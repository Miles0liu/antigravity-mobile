package proxy

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"antigravity-mobile/internal/config"
)

const (
	QueueModeMerge      = "merge"
	QueueModeSequential = "sequential"

	managedQueueStateQueued      = "queued"
	managedQueueStateDispatching = "dispatching"

	maxQueueCoordMapEntries = 2048
)

type managedQueueEntry struct {
	ID                      string                 `json:"id"`
	CascadeID               string                 `json:"cascadeId"`
	ClientMessageID         string                 `json:"clientMessageId,omitempty"`
	Text                    string                 `json:"text"`
	Media                   []string               `json:"media,omitempty"`
	ImageURLs               []string               `json:"imageUrls,omitempty"`
	Timestamp               int64                  `json:"timestamp"`
	TargetModel             string                 `json:"targetModel,omitempty"`
	Payload                 map[string]interface{} `json:"payload"`
	State                   string                 `json:"state,omitempty"`
	DispatchClientMessageID string                 `json:"dispatchClientMessageId,omitempty"`
	DispatchedAtMs          int64                  `json:"dispatchedAtMs,omitempty"`
}

type queueModeDiskSnapshot struct {
	Modes          map[string]string `json:"modes"`
	PausedByRevert map[string]bool   `json:"pausedByRevert,omitempty"`
}

type managedQueueDiskSnapshot struct {
	Queues map[string][]managedQueueEntry `json:"queues"`
}

type dispatchedQueueMarker struct {
	ID              string
	ClientMessageID string
	NormText        string
	DispatchedAt    time.Time
}

const dispatchedQueueMarkerTTL = 35 * time.Second

var (
	queueCoordMu          sync.Mutex
	queueCoordLoaded      bool
	queueCoordDir         string
	queueModesByCascade   = make(map[string]string)
	pausedByRevert        = make(map[string]bool)
	managedQueues         = make(map[string][]managedQueueEntry)
	dispatchingCascades   = make(map[string]bool)
	dispatchBackoff       = make(map[string]time.Time)
	recentlyDispatchedMap = make(map[string][]dispatchedQueueMarker)
	queueWatcherOnce      sync.Once
)

func normalizeQueueMode(raw string) (string, bool) {
	switch strings.ToLower(strings.TrimSpace(raw)) {
	case "", "merge", "merged", "combine", "combined":
		return QueueModeMerge, true
	case "sequential", "single", "one_by_one", "fifo", "serial":
		return QueueModeSequential, true
	default:
		return QueueModeMerge, false
	}
}

func queueModeFilePath() string {
	return filepath.Join(config.GetDataDir(), "queue_mode_state.json")
}

func managedQueueFilePath() string {
	return filepath.Join(config.GetDataDir(), "managed_queue.json")
}

func ensureQueueCoordLoadedLocked() {
	dir := config.GetDataDir()
	if queueCoordLoaded && queueCoordDir == dir {
		return
	}
	queueCoordDir = dir
	queueCoordLoaded = true
	queueModesByCascade = make(map[string]string)
	pausedByRevert = make(map[string]bool)
	managedQueues = make(map[string][]managedQueueEntry)

	if raw, err := os.ReadFile(queueModeFilePath()); err == nil && len(raw) > 0 {
		var snap queueModeDiskSnapshot
		if json.Unmarshal(raw, &snap) == nil {
			for cid, mode := range snap.Modes {
				if norm, ok := normalizeQueueMode(mode); ok && strings.TrimSpace(cid) != "" {
					queueModesByCascade[strings.TrimSpace(cid)] = norm
				}
			}
			for cid, paused := range snap.PausedByRevert {
				if paused && strings.TrimSpace(cid) != "" {
					pausedByRevert[strings.TrimSpace(cid)] = true
				}
			}
		}
	}
	if raw, err := os.ReadFile(managedQueueFilePath()); err == nil && len(raw) > 0 {
		var snap managedQueueDiskSnapshot
		if json.Unmarshal(raw, &snap) == nil && snap.Queues != nil {
			for cid, items := range snap.Queues {
				cid = strings.TrimSpace(cid)
				if cid != "" && len(items) > 0 {
					for i := range items {
						if items[i].State == "" {
							items[i].State = managedQueueStateQueued
						}
					}
					managedQueues[cid] = items
				}
			}
		}
	}
}

func persistQueueModesLocked() {
	path := queueModeFilePath()
	_ = os.MkdirAll(filepath.Dir(path), 0o700)
	snap := queueModeDiskSnapshot{
		Modes:          queueModesByCascade,
		PausedByRevert: pausedByRevert,
	}
	raw, err := json.Marshal(snap)
	if err != nil {
		return
	}
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, raw, 0o600); err == nil {
		_ = os.Rename(tmp, path)
	}
}

func pruneQueueCoordMapsLocked(now time.Time) {
	for cid, nextAt := range dispatchBackoff {
		if !now.Before(nextAt) {
			delete(dispatchBackoff, cid)
		}
	}
	if len(dispatchBackoff) > maxQueueCoordMapEntries {
		evicted := 0
		for cid := range dispatchBackoff {
			delete(dispatchBackoff, cid)
			evicted++
			if len(dispatchBackoff) <= maxQueueCoordMapEntries/2 || evicted >= maxQueueCoordMapEntries/2 {
				break
			}
		}
	}
	for cid := range recentlyDispatchedMap {
		pruneDispatchedLocked(cid, now)
	}
	if len(recentlyDispatchedMap) > maxQueueCoordMapEntries {
		for cid := range recentlyDispatchedMap {
			delete(recentlyDispatchedMap, cid)
			if len(recentlyDispatchedMap) <= maxQueueCoordMapEntries/2 {
				break
			}
		}
	}
	if len(queueModesByCascade) > maxQueueCoordMapEntries {
		changed := false
		for cid := range queueModesByCascade {
			if len(managedQueues[cid]) > 0 {
				continue
			}
			delete(queueModesByCascade, cid)
			changed = true
			if len(queueModesByCascade) <= maxQueueCoordMapEntries/2 {
				break
			}
		}
		if changed {
			persistQueueModesLocked()
		}
	}
}

// PurgeDeletedCascadeQueueState releases per-cascade queue state when a cascade is deleted.
func PurgeDeletedCascadeQueueState(cascadeID string) {
	cid := strings.TrimSpace(cascadeID)
	if cid == "" {
		return
	}
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	modeChanged := false
	if _, ok := queueModesByCascade[cid]; ok {
		delete(queueModesByCascade, cid)
		modeChanged = true
	}
	if pausedByRevert[cid] {
		delete(pausedByRevert, cid)
		modeChanged = true
	}
	queueChanged := false
	if _, ok := managedQueues[cid]; ok {
		delete(managedQueues, cid)
		queueChanged = true
	}
	delete(dispatchBackoff, cid)
	delete(recentlyDispatchedMap, cid)
	if modeChanged {
		persistQueueModesLocked()
	}
	if queueChanged {
		persistManagedQueuesLocked()
	}
	queueCoordMu.Unlock()
}

func persistManagedQueuesLocked() {
	path := managedQueueFilePath()
	_ = os.MkdirAll(filepath.Dir(path), 0o700)
	snap := managedQueueDiskSnapshot{Queues: managedQueues}
	raw, err := json.Marshal(snap)
	if err != nil {
		return
	}
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, raw, 0o600); err == nil {
		_ = os.Rename(tmp, path)
	}
}

// GetQueueMode returns the active queue dispatch mode ("merge" by default, or "sequential") for a cascade.
func (p *Proxy) GetQueueMode(cascadeID string) string {
	cid := strings.TrimSpace(cascadeID)
	queueCoordMu.Lock()
	defer queueCoordMu.Unlock()
	ensureQueueCoordLoadedLocked()
	if cid != "" {
		if m, ok := queueModesByCascade[cid]; ok && m != "" {
			return m
		}
	}
	return QueueModeMerge
}

// SetQueueMode persists the queue dispatch mode for a cascade and wakes active streams.
func (p *Proxy) SetQueueMode(cascadeID, rawMode string) (string, error) {
	cid := strings.TrimSpace(cascadeID)
	if cid == "" {
		return "", fmt.Errorf("cascadeId is required")
	}
	mode, ok := normalizeQueueMode(rawMode)
	if !ok {
		return "", fmt.Errorf("invalid mode %q (expected merge or sequential)", rawMode)
	}
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	queueModesByCascade[cid] = mode
	pruneQueueCoordMapsLocked(time.Now())
	persistQueueModesLocked()
	queueCoordMu.Unlock()

	if p != nil {
		p.notifyStreamTouch(cid)
	}
	return mode, nil
}

// HandleQueueMode serves GET/PUT/POST /gateway/queue-mode.
func (p *Proxy) HandleQueueMode(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		cid := strings.TrimSpace(r.URL.Query().Get("cascadeId"))
		mode := p.GetQueueMode(cid)
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"cascadeId": cid,
			"mode":      mode,
		})
	case http.MethodPut, http.MethodPost:
		var req struct {
			CascadeID string `json:"cascadeId"`
			Mode      string `json:"mode"`
		}
		if err := json.NewDecoder(io.LimitReader(r.Body, 16*1024)).Decode(&req); err != nil {
			writeJSONError(w, "invalid json body", http.StatusBadRequest)
			return
		}
		if strings.TrimSpace(req.CascadeID) == "" {
			req.CascadeID = strings.TrimSpace(r.URL.Query().Get("cascadeId"))
		}
		mode, err := p.SetQueueMode(req.CascadeID, req.Mode)
		if err != nil {
			writeJSONError(w, err.Error(), http.StatusBadRequest)
			return
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"ok":        true,
			"cascadeId": strings.TrimSpace(req.CascadeID),
			"mode":      mode,
		})
	default:
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

func isWhenIdleStrategyValue(raw interface{}) bool {
	if raw == nil {
		return false
	}
	switch v := raw.(type) {
	case float64:
		return int(v) == 2
	case int:
		return v == 2
	case int64:
		return v == 2
	case string:
		up := strings.ToUpper(strings.TrimSpace(v))
		return up == "2" || strings.Contains(up, "WHEN_IDLE")
	default:
		return false
	}
}

func isForceImmediateStrategyValue(raw interface{}) bool {
	if raw == nil {
		return false
	}
	switch v := raw.(type) {
	case float64:
		return int(v) == 1
	case int:
		return v == 1
	case int64:
		return v == 1
	case string:
		up := strings.ToUpper(strings.TrimSpace(v))
		return up == "1" || strings.Contains(up, "NEXT_INVOCATION") || strings.Contains(up, "IMMEDIATE")
	default:
		return false
	}
}

// PauseManagedQueueDispatch delays automatic queue draining for cascadeID (e.g. after user clicks Stop).
func (p *Proxy) PauseManagedQueueDispatch(cascadeID string, d time.Duration) {
	cid := strings.TrimSpace(cascadeID)
	if cid == "" || d <= 0 {
		return
	}
	now := time.Now()
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	pruneQueueCoordMapsLocked(now)
	nextAt := now.Add(d)
	if cur, ok := dispatchBackoff[cid]; !ok || nextAt.After(cur) {
		dispatchBackoff[cid] = nextAt
	}
	queueCoordMu.Unlock()
}

// PauseManagedQueueForRevert pauses automatic managed-queue dispatch for cascadeID until the user
// explicitly dispatches, sends a new message, or removes all queued items.
func (p *Proxy) PauseManagedQueueForRevert(cascadeID string) {
	cid := strings.TrimSpace(cascadeID)
	if cid == "" {
		return
	}
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	if !pausedByRevert[cid] {
		pausedByRevert[cid] = true
		persistQueueModesLocked()
	}
	queueCoordMu.Unlock()
	if p != nil {
		p.notifyStreamTouch(cid)
	}
}

// ResumeManagedQueueForRevert clears a revert-induced managed-queue pause for cascadeID.
func (p *Proxy) ResumeManagedQueueForRevert(cascadeID string) {
	cid := strings.TrimSpace(cascadeID)
	if cid == "" {
		return
	}
	changed := false
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	if pausedByRevert[cid] {
		delete(pausedByRevert, cid)
		persistQueueModesLocked()
		changed = true
	}
	queueCoordMu.Unlock()
	if changed && p != nil {
		p.notifyStreamTouch(cid)
	}
}

// IsManagedQueuePausedByRevert reports whether cascadeID's managed queue is paused after a revert.
func (p *Proxy) IsManagedQueuePausedByRevert(cascadeID string) bool {
	cid := strings.TrimSpace(cascadeID)
	if cid == "" {
		return false
	}
	queueCoordMu.Lock()
	defer queueCoordMu.Unlock()
	ensureQueueCoordLoadedLocked()
	return pausedByRevert[cid]
}

// ManagedQueueSignature returns a compact state signature for cascadeID's managed queue so
// HandleCascadeStream pushes immediately when queued items, states, or pause flags change.
func (p *Proxy) ManagedQueueSignature(cascadeID string) string {
	cid := strings.TrimSpace(cascadeID)
	if cid == "" {
		return ""
	}
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	entries := managedQueues[cid]
	paused := pausedByRevert[cid]
	mode := queueModesByCascade[cid]
	if len(entries) == 0 && !paused {
		queueCoordMu.Unlock()
		return ""
	}
	parts := make([]string, 0, len(entries))
	for _, e := range entries {
		st := e.State
		if st == "" {
			st = managedQueueStateQueued
		}
		parts = append(parts, e.ID+"="+st)
	}
	queueCoordMu.Unlock()
	return fmt.Sprintf("mq:%d:%s:%t:%s", len(parts), strings.Join(parts, ","), paused, mode)
}

func shouldHoldInManagedQueue(p *Proxy, cascadeID string, rawMap map[string]interface{}, queueAware bool) bool {
	if p == nil || strings.TrimSpace(cascadeID) == "" {
		return false
	}
	cid := strings.TrimSpace(cascadeID)
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	_, hasExplicit := queueModesByCascade[cid]
	hasExisting := len(managedQueues[cid]) > 0
	isDispatching := dispatchingCascades[cid]
	queueCoordMu.Unlock()

	hasAsyncMedia := p.hasAsyncMediaSend(cid)

	// Strict FIFO guardrail: if earlier messages are already waiting (or actively dispatching / ingesting media)
	// in this cascade's managed queue, NEVER let a newer normal (non-force-immediate) message
	// jump ahead of them! Append it to the queue so it merges or runs strictly in FIFO order.
	if !isForceImmediateStrategyValue(rawMap["deliveryStrategy"]) && (hasExisting || isDispatching || hasAsyncMedia) {
		return true
	}

	if !isWhenIdleStrategyValue(rawMap["deliveryStrategy"]) {
		return false
	}

	// Hold BOTH "merge" and "sequential" WHEN_IDLE messages in the gateway's fast disk-backed
	// managed queue so clients never block 50-70s on upstream SendUserCascadeMessage while an
	// agent turn is actively running.
	if !queueAware && !hasExplicit && !hasExisting {
		return false
	}
	return true
}

// isQueuedImageMedia returns true only for genuine image MIME types or image file extensions,
// preventing video (.mp4/.mov/.webm) or document attachments from polluting imageUrls[].
func isQueuedImageMedia(mimeType, uri string) bool {
	mt := strings.ToLower(strings.TrimSpace(mimeType))
	if mt != "" {
		return strings.HasPrefix(mt, "image/")
	}
	clean := strings.ToLower(strings.TrimSpace(uri))
	if clean == "" {
		return false
	}
	if idx := strings.IndexAny(clean, "?#"); idx >= 0 {
		clean = clean[:idx]
	}
	switch filepath.Ext(clean) {
	case ".png", ".jpg", ".jpeg", ".gif", ".webp", ".heic", ".heif", ".bmp", ".tiff", ".tif", ".svg", ".avif":
		return true
	default:
		return false
	}
}

func generateManagedQueueID() string {
	var b [8]byte
	_, _ = rand.Read(b[:])
	return "mgyq-" + hex.EncodeToString(b[:])
}

func extractDisplayFromRawMessage(rawMap map[string]interface{}) (text string, media []string, imageURLs []string) {
	var parts []string
	if items, ok := rawMap["items"].([]interface{}); ok && len(items) > 0 {
		for _, it := range items {
			m, ok := it.(map[string]interface{})
			if !ok {
				continue
			}
			if t, ok := m["text"].(string); ok && strings.TrimSpace(t) != "" {
				parts = append(parts, t)
			} else if name, _, isSlash := slashCommandName(m); isSlash && name != "" {
				parts = append(parts, "/"+name)
			}
		}
	}
	if len(parts) > 0 {
		text = strings.TrimSpace(strings.Join(parts, ""))
	} else if t, ok := rawMap["text"].(string); ok {
		text = strings.TrimSpace(t)
	}

	if mediaList, ok := rawMap["media"].([]interface{}); ok {
		for _, item := range mediaList {
			m, ok := item.(map[string]interface{})
			if !ok {
				continue
			}
			mt, _ := m["mimeType"].(string)
			u, _ := m["uri"].(string)
			if b64, ok := m["inlineData"].(string); ok && b64 != "" {
				if mt == "" || strings.HasPrefix(strings.ToLower(strings.TrimSpace(mt)), "image/") {
					media = append(media, b64)
				}
			} else if u != "" && isQueuedImageMedia(mt, u) {
				imageURLs = append(imageURLs, u)
			}
		}
	}
	return text, media, imageURLs
}

func cloneRawPayloadMap(src map[string]interface{}) map[string]interface{} {
	raw, err := json.Marshal(src)
	if err != nil {
		return src
	}
	var out map[string]interface{}
	if json.Unmarshal(raw, &out) != nil {
		return src
	}
	return out
}

// EnqueueManagedQueueItem appends a WHEN_IDLE message to the gateway's disk-backed managed queue.
func (p *Proxy) EnqueueManagedQueueItem(cascadeID, clientMsgID, targetModel string, rawMap map[string]interface{}) QueuedMessageItem {
	cid := strings.TrimSpace(cascadeID)
	cmid := strings.TrimSpace(clientMsgID)
	text, media, imageURLs := extractDisplayFromRawMessage(rawMap)
	nowMs := time.Now().UnixMilli()
	payloadCopy := cloneRawPayloadMap(rawMap)
	delete(payloadCopy, "deliveryStrategy")
	delete(payloadCopy, "draftScopeKey")
	delete(payloadCopy, "useCloudDraft")
	delete(payloadCopy, "draftRev")

	entry := managedQueueEntry{
		ID:              generateManagedQueueID(),
		CascadeID:       cid,
		ClientMessageID: cmid,
		Text:            text,
		Media:           media,
		ImageURLs:       imageURLs,
		Timestamp:       nowMs,
		TargetModel:     strings.TrimSpace(targetModel),
		Payload:         payloadCopy,
		State:           managedQueueStateQueued,
	}

	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	// Deduplicate by clientMessageId if the client retried the same queued send.
	if cmid != "" {
		for _, existing := range managedQueues[cid] {
			if existing.ClientMessageID == cmid {
				queueCoordMu.Unlock()
				return managedEntryToQueuedItem(existing)
			}
		}
	}
	managedQueues[cid] = append(managedQueues[cid], entry)
	persistManagedQueuesLocked()
	queueCoordMu.Unlock()

	if p != nil {
		p.ensureManagedQueueWatcherStarted()
		p.notifyStreamTouch(cid)
	}
	return managedEntryToQueuedItem(entry)
}

func managedEntryToQueuedItem(e managedQueueEntry) QueuedMessageItem {
	return QueuedMessageItem{
		ID:              e.ID,
		Text:            e.Text,
		Media:           e.Media,
		ImageURLs:       e.ImageURLs,
		CreatedAt:       time.UnixMilli(e.Timestamp).UTC().Format(time.RFC3339),
		ClientMessageID: e.ClientMessageID,
	}
}

// GetManagedQueuedMessages returns all gateway-held queued items for cascadeID that are awaiting dispatch.
func (p *Proxy) GetManagedQueuedMessages(cascadeID string) []QueuedMessageItem {
	cid := strings.TrimSpace(cascadeID)
	if cid == "" {
		return nil
	}
	queueCoordMu.Lock()
	defer queueCoordMu.Unlock()
	ensureQueueCoordLoadedLocked()
	entries := managedQueues[cid]
	if len(entries) == 0 {
		return nil
	}
	out := make([]QueuedMessageItem, 0, len(entries))
	for _, e := range entries {
		if e.State == managedQueueStateDispatching {
			continue
		}
		out = append(out, managedEntryToQueuedItem(e))
	}
	if len(out) == 0 {
		return nil
	}
	return out
}

func recordDispatchedEntriesLocked(cascadeID string, entries []managedQueueEntry) {
	if cascadeID == "" || len(entries) == 0 {
		return
	}
	now := time.Now()
	pruneDispatchedLocked(cascadeID, now)
	cur := recentlyDispatchedMap[cascadeID]
	for _, e := range entries {
		body, _ := splitAttachmentBlockFromText(e.Text)
		cur = append(cur, dispatchedQueueMarker{
			ID:              e.ID,
			ClientMessageID: strings.TrimSpace(e.ClientMessageID),
			NormText:        normalizeTextForComparison(body),
			DispatchedAt:    now,
		})
	}
	recentlyDispatchedMap[cascadeID] = cur
}

func clearDispatchedEntriesLocked(cascadeID string, entries []managedQueueEntry) {
	if cascadeID == "" || len(entries) == 0 {
		return
	}
	cur := recentlyDispatchedMap[cascadeID]
	if len(cur) == 0 {
		return
	}
	dropIDs := make(map[string]bool, len(entries))
	dropCIDs := make(map[string]bool, len(entries))
	for _, e := range entries {
		if e.ID != "" {
			dropIDs[e.ID] = true
		}
		if cid := strings.TrimSpace(e.ClientMessageID); cid != "" {
			dropCIDs[cid] = true
		}
	}
	kept := cur[:0]
	for _, m := range cur {
		if (m.ID != "" && dropIDs[m.ID]) || (m.ClientMessageID != "" && dropCIDs[m.ClientMessageID]) {
			continue
		}
		kept = append(kept, m)
	}
	if len(kept) == 0 {
		delete(recentlyDispatchedMap, cascadeID)
	} else {
		recentlyDispatchedMap[cascadeID] = kept
	}
}

func pruneDispatchedLocked(cascadeID string, now time.Time) {
	cur := recentlyDispatchedMap[cascadeID]
	if len(cur) == 0 {
		return
	}
	kept := cur[:0]
	for _, m := range cur {
		if now.Sub(m.DispatchedAt) < dispatchedQueueMarkerTTL {
			kept = append(kept, m)
		}
	}
	if len(kept) == 0 {
		delete(recentlyDispatchedMap, cascadeID)
	} else {
		recentlyDispatchedMap[cascadeID] = kept
	}
}

func isRecentlyDispatchedLocked(cascadeID string, item QueuedMessageItem, now time.Time) bool {
	pruneDispatchedLocked(cascadeID, now)
	cur := recentlyDispatchedMap[cascadeID]
	if len(cur) == 0 {
		return false
	}
	itemCID := strings.TrimSpace(item.ClientMessageID)
	body, _ := splitAttachmentBlockFromText(item.Text)
	norm := normalizeTextForComparison(body)
	for _, m := range cur {
		if item.ID != "" && m.ID == item.ID {
			return true
		}
		if itemCID != "" && m.ClientMessageID != "" && m.ClientMessageID == itemCID {
			return true
		}
		if norm != "" && m.NormText != "" && norm == m.NormText {
			return true
		}
	}
	return false
}

// MergeWithManagedQueuedMessages appends gateway-held queue items onto upstream pending messages without duplicates,
// and strips items that were already popped & dispatched so the queue card vanishes immediately once sending starts.
func (p *Proxy) MergeWithManagedQueuedMessages(cascadeID string, upstream []QueuedMessageItem) []QueuedMessageItem {
	cid := strings.TrimSpace(cascadeID)
	managed := p.GetManagedQueuedMessages(cid)

	now := time.Now()
	queueCoordMu.Lock()
	filteredUpstream := make([]QueuedMessageItem, 0, len(upstream))
	for _, u := range upstream {
		if cid != "" && isRecentlyDispatchedLocked(cid, u, now) {
			continue
		}
		filteredUpstream = append(filteredUpstream, u)
	}
	queueCoordMu.Unlock()

	if len(managed) == 0 {
		return filteredUpstream
	}
	out := make([]QueuedMessageItem, 0, len(filteredUpstream)+len(managed))
	seenID := make(map[string]bool, len(filteredUpstream))
	seenClient := make(map[string]bool, len(filteredUpstream))
	for _, u := range filteredUpstream {
		out = append(out, u)
		if u.ID != "" {
			seenID[u.ID] = true
		}
		if u.ClientMessageID != "" {
			seenClient[u.ClientMessageID] = true
		}
	}
	for _, m := range managed {
		if m.ID != "" && seenID[m.ID] {
			continue
		}
		if m.ClientMessageID != "" && seenClient[m.ClientMessageID] {
			continue
		}
		out = append(out, m)
	}
	return out
}

// RemoveManagedQueueItem removes a buffered queue item by ID or clientMessageId. Returns true if removed.
func (p *Proxy) RemoveManagedQueueItem(cascadeID, messageID, clientMsgID string) bool {
	cid := strings.TrimSpace(cascadeID)
	mid := strings.TrimSpace(messageID)
	cmid := strings.TrimSpace(clientMsgID)
	if cid == "" || (mid == "" && cmid == "") {
		return false
	}
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	entries := managedQueues[cid]
	if len(entries) == 0 {
		queueCoordMu.Unlock()
		return false
	}
	kept := make([]managedQueueEntry, 0, len(entries))
	removed := false
	for _, e := range entries {
		if (mid != "" && e.ID == mid) || (cmid != "" && e.ClientMessageID == cmid) {
			removed = true
			continue
		}
		kept = append(kept, e)
	}
	if removed {
		hasQueued := false
		for _, e := range kept {
			if e.State != managedQueueStateDispatching {
				hasQueued = true
				break
			}
		}
		if len(kept) == 0 {
			delete(managedQueues, cid)
		} else {
			managedQueues[cid] = kept
		}
		persistManagedQueuesLocked()
		if !hasQueued && pausedByRevert[cid] {
			delete(pausedByRevert, cid)
			persistQueueModesLocked()
		}
	}
	queueCoordMu.Unlock()

	if removed && p != nil {
		p.notifyStreamTouch(cid)
	}
	return removed
}

// splitAttachmentBlockFromText separates user prose from the gateway's trailing
// "📎 附件（已上传到本机，可直接读取）：\n- /path ..." block so merged messages consolidate
// all attachments cleanly at the end without breaking mid-message client parsing.
func splitAttachmentBlockFromText(raw string) (body string, attLines []string) {
	idx := strings.Index(raw, attachmentHeader)
	if idx < 0 {
		return strings.TrimSpace(raw), nil
	}
	before := strings.TrimSpace(raw[:idx])
	after := raw[idx+len(attachmentHeader):]
	var trailingProse []string
	inList := true
	for _, line := range strings.Split(after, "\n") {
		trimmed := strings.TrimSpace(line)
		if trimmed == "" {
			if len(attLines) > 0 {
				inList = false
			}
			continue
		}
		if inList && strings.HasPrefix(trimmed, "- ") {
			attLines = append(attLines, trimmed)
		} else {
			inList = false
			trailingProse = append(trailingProse, line)
		}
	}
	if len(trailingProse) > 0 {
		tail := strings.TrimSpace(strings.Join(trailingProse, "\n"))
		if tail != "" {
			if before == "" {
				before = tail
			} else {
				before = before + "\n" + tail
			}
		}
	}
	return before, attLines
}

func stripInboxIDPrefix(baseName string) string {
	// Inbox files are stored as <16-hex>-<originalName>
	if len(baseName) > attachmentIDLen+1 && baseName[attachmentIDLen] == '-' {
		prefix := baseName[:attachmentIDLen]
		if attachmentIDPattern.MatchString(prefix) {
			return baseName[attachmentIDLen+1:]
		}
	}
	return baseName
}

func classifyMergedAssetCategory(mimeType, pathOrURI string) string {
	mt := strings.ToLower(strings.TrimSpace(mimeType))
	if strings.HasPrefix(mt, "image/") {
		return "image"
	}
	if strings.HasPrefix(mt, "video/") {
		return "video"
	}
	if strings.HasPrefix(mt, "audio/") {
		return "audio"
	}
	clean := strings.TrimSpace(pathOrURI)
	if idx := strings.IndexAny(clean, "?#"); idx >= 0 {
		clean = clean[:idx]
	}
	if isQueuedImageMedia("", clean) {
		return "image"
	}
	switch attachmentKind(filepath.Base(clean)) {
	case "video":
		return "video"
	case "audio":
		return "audio"
	default:
		return "file"
	}
}

func parseAttachmentLineMeta(line string) (category, displayName, canonicalBase string) {
	s := strings.TrimSpace(strings.TrimPrefix(strings.TrimSpace(line), "-"))
	pathPart := s
	if idx := strings.LastIndex(s, " ("); idx > 0 && strings.HasSuffix(s, ")") {
		pathPart = strings.TrimSpace(s[:idx])
	}
	base := filepath.Base(pathPart)
	displayName = stripInboxIDPrefix(base)
	canonicalBase = strings.ToLower(base)
	category = classifyMergedAssetCategory("", pathPart)
	return category, displayName, canonicalBase
}

func formatCompactNumberedSeries(noun string, nums []int) string {
	if len(nums) == 0 {
		return ""
	}
	if len(nums) == 1 {
		return fmt.Sprintf("%s%d", noun, nums[0])
	}
	if len(nums) == 2 {
		return fmt.Sprintf("%s%d、%s%d", noun, nums[0], noun, nums[1])
	}
	contiguous := true
	for i := 1; i < len(nums); i++ {
		if nums[i] != nums[i-1]+1 {
			contiguous = false
			break
		}
	}
	if contiguous {
		return fmt.Sprintf("%s%d-%d", noun, nums[0], nums[len(nums)-1])
	}
	parts := make([]string, len(nums))
	for i, n := range nums {
		parts[i] = fmt.Sprintf("%s%d", noun, n)
	}
	return strings.Join(parts, "、")
}

func stripAttachmentBlockFromItems(items []interface{}) ([]interface{}, []string) {
	if len(items) == 0 {
		return nil, nil
	}
	out := make([]interface{}, 0, len(items))
	var extractedLines []string
	for _, rawIt := range items {
		m, ok := rawIt.(map[string]interface{})
		if !ok {
			out = append(out, rawIt)
			continue
		}
		if t, hasText := m["text"].(string); hasText && strings.Contains(t, attachmentHeader) {
			body, lines := splitAttachmentBlockFromText(t)
			extractedLines = append(extractedLines, lines...)
			if strings.TrimSpace(body) != "" {
				cp := make(map[string]interface{}, len(m))
				for k, v := range m {
					cp[k] = v
				}
				cp["text"] = body
				out = append(out, cp)
			}
			continue
		}
		out = append(out, m)
	}
	return out, extractedLines
}

func buildMergedDispatchPayload(entries []managedQueueEntry) (map[string]interface{}, string) {
	if len(entries) == 0 {
		return nil, ""
	}
	if len(entries) == 1 {
		p := cloneRawPayloadMap(entries[0].Payload)
		delete(p, "deliveryStrategy")
		delete(p, "draftScopeKey")
		delete(p, "useCloudDraft")
		delete(p, "draftRev")
		return p, entries[0].TargetModel
	}

	// Base starts from the latest entry (carrying the newest cascadeConfig/model/agentSpec).
	latest := entries[len(entries)-1]
	merged := cloneRawPayloadMap(latest.Payload)
	delete(merged, "deliveryStrategy")
	delete(merged, "draftScopeKey")
	delete(merged, "useCloudDraft")
	delete(merged, "draftRev")
	delete(merged, "tags")
	delete(merged, "clientMessageId")

	var combinedItems []interface{}
	var combinedTexts []string
	var combinedMedia []interface{}
	var consolidatedAttLines []string
	seenAttLine := make(map[string]bool)

	// Merge contextItems across all queued entries (deduplicated) so @file mentions in earlier items survive.
	var mergedContextItems []interface{}
	seenCtxKey := make(map[string]bool)
	for _, e := range entries {
		if ctxList, ok := e.Payload["contextItems"].([]interface{}); ok {
			for _, ci := range ctxList {
				b, err := json.Marshal(ci)
				if err != nil {
					continue
				}
				key := string(b)
				if !seenCtxKey[key] {
					seenCtxKey[key] = true
					mergedContextItems = append(mergedContextItems, ci)
				}
			}
		}
	}

	nextImgIdx := 1
	nextVidIdx := 1
	nextAudIdx := 1
	nextDocIdx := 1

	for idx, e := range entries {
		if idx > 0 && len(combinedItems) > 0 {
			combinedItems = append(combinedItems, map[string]interface{}{"text": "\n\n"})
		}

		bodyText, textAttLines := splitAttachmentBlockFromText(e.Text)
		rawItems, _ := e.Payload["items"].([]interface{})
		cleanItems, itemAttLines := stripAttachmentBlockFromItems(rawItems)

		// Collect unique attachment lines belonging to this entry
		entryAttLines := make([]string, 0, len(textAttLines)+len(itemAttLines))
		entrySeenLine := make(map[string]bool)
		for _, l := range append(itemAttLines, textAttLines...) {
			if !entrySeenLine[l] {
				entrySeenLine[l] = true
				entryAttLines = append(entryAttLines, l)
			}
			if !seenAttLine[l] {
				seenAttLine[l] = true
				consolidatedAttLines = append(consolidatedAttLines, l)
			}
		}

		// Classify assets for this entry: images, videos, audio, and documents/files.
		var imgNums []int
		var namedTags []string
		entryCountedBases := make(map[string]bool)

		// 1. Account for uploaded file attachments (videos, audio, docs, code, etc.)
		for _, line := range entryAttLines {
			cat, dispName, canonBase := parseAttachmentLineMeta(line)
			if canonBase != "" {
				entryCountedBases[canonBase] = true
			}
			switch cat {
			case "image":
				imgNums = append(imgNums, nextImgIdx)
				nextImgIdx++
			case "video":
				if dispName != "" {
					namedTags = append(namedTags, fmt.Sprintf("视频%d: %s", nextVidIdx, dispName))
				} else {
					namedTags = append(namedTags, fmt.Sprintf("视频%d", nextVidIdx))
				}
				nextVidIdx++
			case "audio":
				if dispName != "" {
					namedTags = append(namedTags, fmt.Sprintf("音频%d: %s", nextAudIdx, dispName))
				} else {
					namedTags = append(namedTags, fmt.Sprintf("音频%d", nextAudIdx))
				}
				nextAudIdx++
			default:
				if dispName != "" {
					namedTags = append(namedTags, fmt.Sprintf("文档%d: %s", nextDocIdx, dispName))
				} else {
					namedTags = append(namedTags, fmt.Sprintf("文档%d", nextDocIdx))
				}
				nextDocIdx++
			}
		}

		// 2. Account for Payload["media"] entries (deduplicating staged native media already counted via attLines)
		if mList, ok := e.Payload["media"].([]interface{}); ok && len(mList) > 0 {
			for _, rawMedia := range mList {
				combinedMedia = append(combinedMedia, rawMedia)
				m, ok := rawMedia.(map[string]interface{})
				if !ok {
					continue
				}
				mt, _ := m["mimeType"].(string)
				u, _ := m["uri"].(string)
				cleanURI := strings.TrimPrefix(strings.TrimSpace(u), "file://")
				base := strings.ToLower(filepath.Base(cleanURI))
				if base != "" && base != "." && entryCountedBases[base] {
					continue
				}
				cat := classifyMergedAssetCategory(mt, cleanURI)
				dispName := stripInboxIDPrefix(filepath.Base(cleanURI))
				if dispName == "." || dispName == "/" {
					dispName = ""
				}
				switch cat {
				case "image":
					imgNums = append(imgNums, nextImgIdx)
					nextImgIdx++
				case "video":
					if dispName != "" {
						namedTags = append(namedTags, fmt.Sprintf("视频%d: %s", nextVidIdx, dispName))
					} else {
						namedTags = append(namedTags, fmt.Sprintf("视频%d", nextVidIdx))
					}
					nextVidIdx++
				case "audio":
					if dispName != "" {
						namedTags = append(namedTags, fmt.Sprintf("音频%d: %s", nextAudIdx, dispName))
					} else {
						namedTags = append(namedTags, fmt.Sprintf("音频%d", nextAudIdx))
					}
					nextAudIdx++
				default:
					if dispName != "" {
						namedTags = append(namedTags, fmt.Sprintf("文档%d: %s", nextDocIdx, dispName))
					} else {
						namedTags = append(namedTags, fmt.Sprintf("文档%d", nextDocIdx))
					}
					nextDocIdx++
				}
			}
		}

		var badgeParts []string
		if imgPart := formatCompactNumberedSeries("图片", imgNums); imgPart != "" {
			badgeParts = append(badgeParts, imgPart)
		}
		badgeParts = append(badgeParts, namedTags...)
		assetPrefix := ""
		if len(badgeParts) > 0 {
			assetPrefix = "(" + strings.Join(badgeParts, "、") + ")"
		}

		prefix := fmt.Sprintf("[%d] ", idx+1)
		if assetPrefix != "" {
			if bodyText != "" || len(cleanItems) > 0 {
				prefix = fmt.Sprintf("[%d] %s ", idx+1, assetPrefix)
			} else {
				prefix = fmt.Sprintf("[%d] %s", idx+1, assetPrefix)
			}
		}
		combinedItems = append(combinedItems, map[string]interface{}{"text": prefix})

		if len(cleanItems) > 0 {
			combinedItems = append(combinedItems, cleanItems...)
		} else if bodyText != "" {
			combinedItems = append(combinedItems, map[string]interface{}{"text": bodyText})
		}

		displayLine := strings.TrimSpace(prefix + bodyText)
		if displayLine != "" {
			combinedTexts = append(combinedTexts, displayLine)
		}
	}

	// Emit ONE consolidated attachment block at the very end so client AttachmentRules.parseBlock
	// renders every video/document cleanly while inline [k] (视频1: ...) tags map each file to its prompt.
	if len(consolidatedAttLines) > 0 {
		block := attachmentHeader + "\n" + strings.Join(consolidatedAttLines, "\n")
		combinedItems = append(combinedItems, map[string]interface{}{"text": "\n\n" + block})
		combinedTexts = append(combinedTexts, block)
	}

	if len(combinedItems) > 0 {
		merged["items"] = combinedItems
	}
	if len(combinedTexts) > 0 {
		merged["text"] = strings.Join(combinedTexts, "\n\n")
	}
	if len(combinedMedia) > 0 {
		merged["media"] = combinedMedia
	}
	if len(mergedContextItems) > 0 {
		merged["contextItems"] = mergedContextItems
	}
	return merged, latest.TargetModel
}

// HandleQueueModeDispatch serves POST /gateway/queue-mode/dispatch for instant non-blocking
// manual dispatch of either all managed queued messages merged ("scope":"all") or a single
// queued item ("scope":"item").
func (p *Proxy) HandleQueueModeDispatch(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var req struct {
		CascadeID       string `json:"cascadeId"`
		Scope           string `json:"scope"` // "all" (default) or "item"
		ItemID          string `json:"itemId,omitempty"`
		ClientMessageID string `json:"clientMessageId,omitempty"`
		DispatchClient  string `json:"dispatchClientMessageId,omitempty"`
	}
	if err := json.NewDecoder(io.LimitReader(r.Body, 32*1024)).Decode(&req); err != nil {
		writeJSONError(w, "invalid json body", http.StatusBadRequest)
		return
	}
	cid := strings.TrimSpace(req.CascadeID)
	if cid == "" {
		writeJSONError(w, "cascadeId is required", http.StatusBadRequest)
		return
	}
	scope := strings.ToLower(strings.TrimSpace(req.Scope))
	if scope == "" {
		scope = "all"
	}

	dispatchCID := strings.TrimSpace(req.DispatchClient)
	if dispatchCID == "" {
		dispatchCID = generateManagedQueueID()
	}
	nowMs := time.Now().UnixMilli()

	var selected []managedQueueEntry
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	if dispatchingCascades[cid] {
		queueCoordMu.Unlock()
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		w.WriteHeader(http.StatusConflict)
		_ = json.NewEncoder(w).Encode(map[string]any{
			"ok":    false,
			"error": "managed queue dispatch already in progress",
		})
		return
	}
	entries := managedQueues[cid]
	if scope == "item" {
		targetID := strings.TrimSpace(req.ItemID)
		targetCID := strings.TrimSpace(req.ClientMessageID)
		for i := range entries {
			if entries[i].State == managedQueueStateDispatching {
				continue
			}
			matched := (targetID != "" && entries[i].ID == targetID) || (targetCID != "" && entries[i].ClientMessageID == targetCID)
			if matched {
				entries[i].State = managedQueueStateDispatching
				entries[i].DispatchClientMessageID = dispatchCID
				entries[i].DispatchedAtMs = nowMs
				selected = append(selected, entries[i])
				break
			}
		}
	} else {
		for i := range entries {
			if entries[i].State == managedQueueStateDispatching {
				continue
			}
			entries[i].State = managedQueueStateDispatching
			entries[i].DispatchClientMessageID = dispatchCID
			entries[i].DispatchedAtMs = nowMs
			selected = append(selected, entries[i])
		}
	}
	if len(selected) > 0 {
		managedQueues[cid] = entries
		dispatchingCascades[cid] = true
		if pausedByRevert[cid] {
			delete(pausedByRevert, cid)
			persistQueueModesLocked()
		}
		recordDispatchedEntriesLocked(cid, selected)
		persistManagedQueuesLocked()
	}
	queueCoordMu.Unlock()

	if len(selected) == 0 {
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		w.WriteHeader(http.StatusNotFound)
		_ = json.NewEncoder(w).Encode(map[string]any{
			"ok":    false,
			"found": false,
			"error": "no matching managed queue items",
		})
		return
	}

	payloadMap, targetModel := buildMergedDispatchPayload(selected)
	applyClientMessageID(payloadMap, dispatchCID)
	mergedText, _ := payloadMap["text"].(string)

	// Notify UI streams immediately so the queue empties on frame 1 without waiting 50-70s for upstream.
	ClearPendingMessagesCache(cid)
	p.notifyStreamTouch(cid)

	go func() {
		defer func() {
			queueCoordMu.Lock()
			delete(dispatchingCascades, cid)
			queueCoordMu.Unlock()
		}()
		p.dispatchEntriesToUpstream(cid, selected, dispatchCID, payloadMap, targetModel, scope)
	}()

	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	_ = json.NewEncoder(w).Encode(map[string]any{
		"ok":              true,
		"found":           true,
		"cascadeId":       cid,
		"scope":           scope,
		"dispatchedCount": len(selected),
		"mergedText":      mergedText,
		"clientMessageId": dispatchCID,
	})
}

func hasActiveBlockingWorkForQueue(details *TrajectoryDetails) bool {
	if details == nil {
		return true
	}
	if strings.EqualFold(details.Status, "CASCADE_RUN_STATUS_RUNNING") || strings.EqualFold(details.Status, "RUNNING") {
		return true
	}
	if details.HasRunningSubagents {
		return true
	}
	for _, sa := range details.Subagents {
		if strings.EqualFold(sa.Status, "running") || strings.EqualFold(sa.Status, "waiting") {
			return true
		}
	}
	for _, rt := range details.RunningTasks {
		if !rt.IsDaemon {
			return true
		}
	}
	if details.PendingInteraction != nil && !details.InteractionDismissed {
		return true
	}
	if details.HasError && !details.ErrorDismissed {
		return true
	}
	return false
}

// TryDispatchManagedQueueAsync inspects live cascade status and, when idle and unblocked,
// dispatches either all buffered entries merged (default) or the first entry (sequential mode).
func (p *Proxy) TryDispatchManagedQueueAsync(cascadeID string, knownDetails *TrajectoryDetails) {
	cid := strings.TrimSpace(cascadeID)
	if p == nil || cid == "" {
		return
	}
	if p.hasAsyncMediaSend(cid) {
		return
	}
	if knownDetails != nil && hasActiveBlockingWorkForQueue(knownDetails) {
		return
	}
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	if len(managedQueues[cid]) == 0 || dispatchingCascades[cid] || pausedByRevert[cid] {
		queueCoordMu.Unlock()
		return
	}
	hasQueued := false
	for _, e := range managedQueues[cid] {
		if e.State != managedQueueStateDispatching {
			hasQueued = true
			break
		}
	}
	if !hasQueued {
		queueCoordMu.Unlock()
		return
	}
	if nextAt, ok := dispatchBackoff[cid]; ok && time.Now().Before(nextAt) {
		queueCoordMu.Unlock()
		return
	}
	dispatchingCascades[cid] = true
	queueCoordMu.Unlock()

	go p.runManagedQueueDispatch(cid, knownDetails == nil)
}

func (p *Proxy) runManagedQueueDispatch(cascadeID string, verifyStatus bool) {
	defer func() {
		queueCoordMu.Lock()
		delete(dispatchingCascades, cascadeID)
		queueCoordMu.Unlock()
	}()

	port, token, _ := p.ensureActiveUpstream(context.Background())
	if port <= 0 || token == "" {
		return
	}

	if verifyStatus {
		rawResp, err := p.fetchUpstreamTrajectory(cascadeID, port, token)
		if err != nil || rawResp == nil {
			return
		}
		details := p.ParseTrajectoryDetailsCached(rawResp)
		if hasActiveBlockingWorkForQueue(&details) {
			return
		}
	}

	// Mark entries as "dispatching" on disk according to active queue mode right before dispatch;
	// remove them only after upstream confirms 2xx (or trajectory reconciliation confirms delivery).
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	if pausedByRevert[cascadeID] {
		queueCoordMu.Unlock()
		return
	}
	entries := managedQueues[cascadeID]
	if len(entries) == 0 {
		queueCoordMu.Unlock()
		return
	}
	mode := QueueModeMerge
	if m, ok := queueModesByCascade[cascadeID]; ok && m != "" {
		mode = m
	}
	var selectedIdx []int
	for i := range entries {
		if entries[i].State == managedQueueStateDispatching {
			continue
		}
		selectedIdx = append(selectedIdx, i)
		if mode == QueueModeSequential {
			break
		}
	}
	if len(selectedIdx) == 0 {
		queueCoordMu.Unlock()
		return
	}
	dispatchCID := ""
	if len(selectedIdx) == 1 {
		dispatchCID = strings.TrimSpace(entries[selectedIdx[0]].ClientMessageID)
	}
	if dispatchCID == "" {
		dispatchCID = generateManagedQueueID()
	}
	nowMs := time.Now().UnixMilli()
	toSend := make([]managedQueueEntry, 0, len(selectedIdx))
	for _, idx := range selectedIdx {
		entries[idx].State = managedQueueStateDispatching
		entries[idx].DispatchClientMessageID = dispatchCID
		entries[idx].DispatchedAtMs = nowMs
		toSend = append(toSend, entries[idx])
	}
	managedQueues[cascadeID] = entries
	recordDispatchedEntriesLocked(cascadeID, toSend)
	persistManagedQueuesLocked()
	queueCoordMu.Unlock()

	// Immediately clear cached pending messages and wake streams BEFORE the slow upstream RPC
	// so the queue card disappears on frame 1 instead of lingering below while the message appears above.
	ClearPendingMessagesCache(cascadeID)
	p.notifyStreamTouch(cascadeID)

	payloadMap, targetModel := buildMergedDispatchPayload(toSend)
	applyClientMessageID(payloadMap, dispatchCID)
	p.dispatchEntriesToUpstream(cascadeID, toSend, dispatchCID, payloadMap, targetModel, mode)
}

func (p *Proxy) areDispatchedEntriesInTrajectory(cascadeID, dispatchCID string, entries []managedQueueEntry) (found bool, checked bool) {
	if p == nil || cascadeID == "" || len(entries) == 0 {
		return false, false
	}
	ClearTrajectoryCache(cascadeID)
	details, err := p.FetchTrajectoryDetails(cascadeID, 0)
	if err != nil || details == nil {
		return false, false
	}
	dcid := strings.TrimSpace(dispatchCID)
	if dcid != "" {
		for _, m := range details.AllMessages {
			if (m.Type == "user" || m.Role == "user") && strings.TrimSpace(m.ClientMessageID) == dcid {
				return true, true
			}
		}
	}
	items := make([]QueuedMessageItem, 0, len(entries))
	for _, e := range entries {
		items = append(items, managedEntryToQueuedItem(e))
	}
	remaining := p.FilterQueuedMessagesAgainstTrajectory(cascadeID, items, nil, details.AllMessages)
	return len(remaining) == 0, true
}

func (p *Proxy) finalizeDispatchedEntries(cascadeID string, sent []managedQueueEntry) {
	if cascadeID == "" || len(sent) == 0 {
		return
	}
	dropIDs := make(map[string]bool, len(sent))
	for _, e := range sent {
		if e.ID != "" {
			dropIDs[e.ID] = true
		}
	}
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	existing := managedQueues[cascadeID]
	kept := make([]managedQueueEntry, 0, len(existing))
	for _, e := range existing {
		if e.ID != "" && dropIDs[e.ID] {
			continue
		}
		kept = append(kept, e)
	}
	if len(kept) == 0 {
		delete(managedQueues, cascadeID)
	} else {
		managedQueues[cascadeID] = kept
	}
	persistManagedQueuesLocked()
	queueCoordMu.Unlock()
}

func (p *Proxy) revertDispatchingEntriesToQueued(cascadeID string, entries []managedQueueEntry) {
	if cascadeID == "" || len(entries) == 0 {
		return
	}
	revertIDs := make(map[string]bool, len(entries))
	for _, e := range entries {
		if e.ID != "" {
			revertIDs[e.ID] = true
		}
	}
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	clearDispatchedEntriesLocked(cascadeID, entries)
	existing := managedQueues[cascadeID]
	foundIDs := make(map[string]bool, len(entries))
	for i := range existing {
		if existing[i].ID != "" && revertIDs[existing[i].ID] {
			existing[i].State = managedQueueStateQueued
			existing[i].DispatchClientMessageID = ""
			existing[i].DispatchedAtMs = 0
			foundIDs[existing[i].ID] = true
		}
	}
	var missing []managedQueueEntry
	for _, e := range entries {
		if e.ID != "" && !foundIDs[e.ID] {
			e.State = managedQueueStateQueued
			e.DispatchClientMessageID = ""
			e.DispatchedAtMs = 0
			missing = append(missing, e)
		}
	}
	if len(missing) > 0 {
		restored := make([]managedQueueEntry, 0, len(missing)+len(existing))
		restored = append(restored, missing...)
		restored = append(restored, existing...)
		managedQueues[cascadeID] = restored
	} else if len(existing) > 0 {
		managedQueues[cascadeID] = existing
	}
	dispatchBackoff[cascadeID] = time.Now().Add(4 * time.Second)
	persistManagedQueuesLocked()
	queueCoordMu.Unlock()
	if p != nil {
		p.notifyStreamTouch(cascadeID)
	}
}

func (p *Proxy) dispatchEntriesToUpstream(cascadeID string, toSend []managedQueueEntry, dispatchCID string, payloadMap map[string]interface{}, targetModel string, mode string) {
	if p == nil || len(toSend) == 0 || payloadMap == nil {
		return
	}
	port, token, _ := p.ensureActiveUpstream(context.Background())
	if port <= 0 || token == "" {
		p.revertDispatchingEntriesToQueued(cascadeID, toSend)
		return
	}
	bodyBytes, err := json.Marshal(payloadMap)
	if err != nil {
		p.revertDispatchingEntriesToQueued(cascadeID, toSend)
		return
	}

	// Use timeout-free streaming client bounded by sendUserCascadeUpstreamTimeout (180s) so
	// large media / busy turn handoffs never hit the 60s longClient cliff.
	ctx, cancel := context.WithTimeout(context.Background(), sendUserCascadeUpstreamTimeout)
	defer cancel()
	sendURL := fmt.Sprintf("https://127.0.0.1:%d/exa.language_server_pb.LanguageServerService/SendUserCascadeMessage", port)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, sendURL, bytes.NewReader(bodyBytes))
	if err != nil {
		p.revertDispatchingEntriesToQueued(cascadeID, toSend)
		return
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Connect-Protocol-Version", "1")
	req.Header.Set("x-codeium-csrf-token", token)
	if targetModel != "" {
		req.Header.Set("X-Antigravity-Model", targetModel)
	}

	client := p.streamingHTTPClient()
	if client == nil && p.longClient != nil {
		cp := *p.longClient
		cp.Timeout = 0
		client = &cp
	}
	if client == nil {
		client = http.DefaultClient
	}
	resp, err := client.Do(req)
	if err != nil {
		if landed, _ := p.areDispatchedEntriesInTrajectory(cascadeID, dispatchCID, toSend); landed {
			slog.Info("[ManagedQueue] upstream dispatch returned error but message confirmed in trajectory; finalizing", "cascadeId", shortCascadeID(cascadeID), "count", len(toSend), "err", err)
			p.finalizeDispatchedEntries(cascadeID, toSend)
			ClearAttentionDismissed(cascadeID, "all")
			ClearTrajectoryCache(cascadeID)
			ClearPendingMessagesCache(cascadeID)
			MarkCascadeMutated(cascadeID, 4*time.Second)
			p.notifyStreamTouch(cascadeID)
			return
		}
		slog.Warn("[ManagedQueue] upstream dispatch failed; restoring queue", "cascadeId", shortCascadeID(cascadeID), "count", len(toSend), "err", err)
		p.revertDispatchingEntriesToQueued(cascadeID, toSend)
		return
	}
	respBody, _ := io.ReadAll(io.LimitReader(resp.Body, 4096))
	resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		if resp.StatusCode >= 500 {
			if landed, _ := p.areDispatchedEntriesInTrajectory(cascadeID, dispatchCID, toSend); landed {
				slog.Info("[ManagedQueue] upstream returned 5xx but message confirmed in trajectory; finalizing", "cascadeId", shortCascadeID(cascadeID), "status", resp.StatusCode, "count", len(toSend))
				p.finalizeDispatchedEntries(cascadeID, toSend)
				ClearAttentionDismissed(cascadeID, "all")
				ClearTrajectoryCache(cascadeID)
				ClearPendingMessagesCache(cascadeID)
				MarkCascadeMutated(cascadeID, 4*time.Second)
				p.notifyStreamTouch(cascadeID)
				return
			}
		}
		slog.Warn("[ManagedQueue] upstream rejected dispatch; restoring queue", "cascadeId", shortCascadeID(cascadeID), "status", resp.StatusCode, "bodyLen", len(respBody))
		p.revertDispatchingEntriesToQueued(cascadeID, toSend)
		return
	}

	p.finalizeDispatchedEntries(cascadeID, toSend)
	slog.Info("[ManagedQueue] dispatched queued messages", "cascadeId", shortCascadeID(cascadeID), "mode", mode, "count", len(toSend))
	ClearAttentionDismissed(cascadeID, "all")
	ClearTrajectoryCache(cascadeID)
	ClearPendingMessagesCache(cascadeID)
	MarkCascadeMutated(cascadeID, 4*time.Second)
	p.notifyStreamTouch(cascadeID)
}

func (p *Proxy) requeueFrontEntries(cascadeID string, entries []managedQueueEntry) {
	p.revertDispatchingEntriesToQueued(cascadeID, entries)
}

// reconcileStaleDispatchingForCascade reconciles entries left in "dispatching" state after a
// gateway crash or restart: finalizes entries confirmed present in upstream trajectory and
// transitions unconfirmed entries back to "queued".
func (p *Proxy) reconcileStaleDispatchingForCascade(cascadeID string) {
	cid := strings.TrimSpace(cascadeID)
	if p == nil || cid == "" {
		return
	}
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	if dispatchingCascades[cid] {
		queueCoordMu.Unlock()
		return
	}
	entries := managedQueues[cid]
	var groups [][]managedQueueEntry
	groupByCID := make(map[string]int)
	for _, e := range entries {
		if e.State != managedQueueStateDispatching {
			continue
		}
		key := strings.TrimSpace(e.DispatchClientMessageID)
		if idx, ok := groupByCID[key]; ok {
			groups[idx] = append(groups[idx], e)
		} else {
			groupByCID[key] = len(groups)
			groups = append(groups, []managedQueueEntry{e})
		}
	}
	if len(groups) == 0 {
		queueCoordMu.Unlock()
		return
	}
	dispatchingCascades[cid] = true
	queueCoordMu.Unlock()

	defer func() {
		queueCoordMu.Lock()
		delete(dispatchingCascades, cid)
		queueCoordMu.Unlock()
	}()

	for _, grp := range groups {
		dcid := strings.TrimSpace(grp[0].DispatchClientMessageID)
		found, checked := p.areDispatchedEntriesInTrajectory(cid, dcid, grp)
		if found {
			slog.Info("[ManagedQueue] recovery confirmed dispatched entries in trajectory; finalizing", "cascadeId", shortCascadeID(cid), "count", len(grp))
			p.finalizeDispatchedEntries(cid, grp)
			p.notifyStreamTouch(cid)
		} else if checked {
			slog.Info("[ManagedQueue] recovery found unconfirmed dispatching entries; re-queueing", "cascadeId", shortCascadeID(cid), "count", len(grp))
			p.revertDispatchingEntriesToQueued(cid, grp)
		}
	}
}

// StartManagedQueueRecovery loads persisted managed_queue.json on gateway boot, reconciles any
// entries orphaned in "dispatching" state, and starts the managed-queue watcher if items exist.
func (p *Proxy) StartManagedQueueRecovery() {
	if p == nil {
		return
	}
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	hasAny := false
	var staleCIDs []string
	for cid, items := range managedQueues {
		if len(items) == 0 {
			continue
		}
		hasAny = true
		for _, it := range items {
			if it.State == managedQueueStateDispatching {
				staleCIDs = append(staleCIDs, cid)
				break
			}
		}
	}
	queueCoordMu.Unlock()

	if len(staleCIDs) > 0 {
		go func(cids []string) {
			for _, cid := range cids {
				p.reconcileStaleDispatchingForCascade(cid)
			}
		}(staleCIDs)
	}
	if hasAny {
		p.ensureManagedQueueWatcherStarted()
	}
}

func (p *Proxy) ensureManagedQueueWatcherStarted() {
	queueWatcherOnce.Do(func() {
		go func() {
			ticker := time.NewTicker(2 * time.Second)
			defer ticker.Stop()
			for range ticker.C {
				now := time.Now()
				queueCoordMu.Lock()
				ensureQueueCoordLoadedLocked()
				pruneQueueCoordMapsLocked(now)
				var staleCIDs []string
				var cids []string
				for cid, items := range managedQueues {
					if len(items) == 0 || dispatchingCascades[cid] {
						continue
					}
					hasStaleDispatching := false
					hasQueued := false
					for _, it := range items {
						if it.State == managedQueueStateDispatching {
							hasStaleDispatching = true
						} else {
							hasQueued = true
						}
					}
					if hasStaleDispatching {
						staleCIDs = append(staleCIDs, cid)
						continue
					}
					if hasQueued && !pausedByRevert[cid] {
						if nextAt, ok := dispatchBackoff[cid]; !ok || !now.Before(nextAt) {
							cids = append(cids, cid)
						}
					}
				}
				queueCoordMu.Unlock()
				for _, cid := range staleCIDs {
					p.reconcileStaleDispatchingForCascade(cid)
				}
				for _, cid := range cids {
					p.TryDispatchManagedQueueAsync(cid, nil)
				}
			}
		}()
	})
}
