package proxy

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"image"
	"image/color"
	"image/png"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/gorilla/websocket"
)

func resetQueueCoordForTest(t *testing.T) {
	t.Helper()
	tmp := t.TempDir()
	t.Setenv("MULTIGRAVITY_DATA_DIR", tmp)
	t.Setenv("MGY_INBOX_DIR", filepath.Join(tmp, "Inbox"))
	queueCoordMu.Lock()
	queueCoordLoaded = false
	queueCoordDir = ""
	queueModesByCascade = make(map[string]string)
	pausedByRevert = make(map[string]bool)
	managedQueues = make(map[string][]managedQueueEntry)
	dispatchingCascades = make(map[string]bool)
	dispatchBackoff = make(map[string]time.Time)
	recentlyDispatchedMap = make(map[string][]dispatchedQueueMarker)
	queueCoordMu.Unlock()
}

func TestQueueModeDefaultAndToggle(t *testing.T) {
	resetQueueCoordForTest(t)
	p := &Proxy{wsConns: map[*websocket.Conn]struct{}{}}
	cid := "cid-queue-mode-1"

	if got := p.GetQueueMode(cid); got != QueueModeMerge {
		t.Fatalf("default queue mode = %q, want %q", got, QueueModeMerge)
	}

	// Switch to sequential via HTTP handler
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPut, "/gateway/queue-mode", strings.NewReader(`{"cascadeId":"cid-queue-mode-1","mode":"sequential"}`))
	p.HandleQueueMode(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("PUT /gateway/queue-mode status=%d body=%s", rec.Code, rec.Body.String())
	}
	if got := p.GetQueueMode(cid); got != QueueModeSequential {
		t.Fatalf("after PUT sequential, mode = %q, want %q", got, QueueModeSequential)
	}

	// GET confirms sequential
	recGet := httptest.NewRecorder()
	p.HandleQueueMode(recGet, httptest.NewRequest(http.MethodGet, "/gateway/queue-mode?cascadeId=cid-queue-mode-1", nil))
	var getResp map[string]any
	if err := json.Unmarshal(recGet.Body.Bytes(), &getResp); err != nil {
		t.Fatalf("decode GET response: %v", err)
	}
	if getResp["mode"] != QueueModeSequential {
		t.Fatalf("GET mode = %v, want sequential", getResp["mode"])
	}
}

func TestManagedQueueEnqueueMergeAndDelete(t *testing.T) {
	resetQueueCoordForTest(t)
	p := &Proxy{wsConns: map[*websocket.Conn]struct{}{}}
	cid := "cid-merge-1"

	q1 := p.EnqueueManagedQueueItem(cid, "cmid-1", "MODEL_A", map[string]interface{}{
		"cascadeId": cid,
		"items":     []interface{}{map[string]interface{}{"text": "第一条指令"}},
		"media":     []interface{}{map[string]interface{}{"inlineData": "QUFB", "mimeType": "image/jpeg"}},
	})
	q2 := p.EnqueueManagedQueueItem(cid, "cmid-2", "MODEL_B", map[string]interface{}{
		"cascadeId": cid,
		"items":     []interface{}{map[string]interface{}{"text": "第二条指令"}},
		"media":     []interface{}{map[string]interface{}{"inlineData": "QkJC", "mimeType": "image/png"}},
	})

	items := p.GetManagedQueuedMessages(cid)
	if len(items) != 2 {
		t.Fatalf("expected 2 managed queue items, got %d", len(items))
	}

	// Merge builds one combined payload preserving both texts and both media entries
	queueCoordMu.Lock()
	entries := append([]managedQueueEntry(nil), managedQueues[cid]...)
	queueCoordMu.Unlock()
	merged, model := buildMergedDispatchPayload(entries)
	if model != "MODEL_B" {
		t.Fatalf("merged targetModel = %q, want MODEL_B", model)
	}
	if txt, _ := merged["text"].(string); !strings.Contains(txt, "[1] (图片1) 第一条指令") || !strings.Contains(txt, "[2] (图片2) 第二条指令") {
		t.Fatalf("merged text missing numbered image correspondence: %q", txt)
	}
	if mediaList, _ := merged["media"].([]interface{}); len(mediaList) != 2 {
		t.Fatalf("merged media count = %d, want 2", len(mediaList))
	}

	// Non-image video URIs must never leak into QueuedMessageItem.ImageURLs
	qVid := p.EnqueueManagedQueueItem(cid, "cmid-vid", "MODEL_B", map[string]interface{}{
		"cascadeId": cid,
		"items":     []interface{}{map[string]interface{}{"text": "视频反馈"}},
		"media":     []interface{}{map[string]interface{}{"uri": "file:///tmp/demo.mp4", "mimeType": "video/mp4"}},
	})
	if len(qVid.ImageURLs) != 0 || len(qVid.Media) != 0 {
		t.Fatalf("video attachment leaked into queued image preview: media=%v urls=%v", qVid.Media, qVid.ImageURLs)
	}
	_ = p.RemoveManagedQueueItem(cid, qVid.ID, "")

	// Deleting q1 by ID and q2 by clientMessageId empties the queue
	if !p.RemoveManagedQueueItem(cid, q1.ID, "") {
		t.Fatalf("expected RemoveManagedQueueItem by ID to succeed")
	}
	if !p.RemoveManagedQueueItem(cid, "", q2.ClientMessageID) {
		t.Fatalf("expected RemoveManagedQueueItem by clientMessageId to succeed")
	}
	if got := p.GetManagedQueuedMessages(cid); len(got) != 0 {
		t.Fatalf("expected empty managed queue after removals, got %d", len(got))
	}
}

func TestHydrateMediaAttachmentIDs(t *testing.T) {
	resetQueueCoordForTest(t)
	inbox, err := AttachmentInboxDir()
	if err != nil {
		t.Fatalf("AttachmentInboxDir: %v", err)
	}

	// Write a tiny valid 1x1 PNG into Inbox under <yyyy-MM>/<id16>-photo.png
	img := image.NewRGBA(image.Rect(0, 0, 1, 1))
	img.Set(0, 0, color.RGBA{R: 10, G: 20, B: 30, A: 255})
	var pngBuf bytes.Buffer
	if err := png.Encode(&pngBuf, img); err != nil {
		t.Fatalf("png encode: %v", err)
	}
	attID := "0123456789abcdef"
	subDir := filepath.Join(inbox, "2026-12")
	if err := os.MkdirAll(subDir, 0o700); err != nil {
		t.Fatalf("mkdir: %v", err)
	}
	filePath := filepath.Join(subDir, attID+"-photo.png")
	if err := os.WriteFile(filePath, pngBuf.Bytes(), 0o600); err != nil {
		t.Fatalf("write png: %v", err)
	}

	rawMap := map[string]interface{}{
		"cascadeId":          "cid-img-hydrate",
		"items":              []interface{}{map[string]interface{}{"text": "check image"}},
		"mediaAttachmentIds": []interface{}{attID},
	}
	changed, err := applyAttachmentsToMessage(rawMap)
	if err != nil {
		t.Fatalf("applyAttachmentsToMessage error: %v", err)
	}
	if !changed {
		t.Fatalf("expected applyAttachmentsToMessage to report changed=true")
	}
	if _, stillHas := rawMap["mediaAttachmentIds"]; stillHas {
		t.Fatalf("expected mediaAttachmentIds to be stripped")
	}
	mediaList, _ := rawMap["media"].([]interface{})
	if len(mediaList) != 1 {
		t.Fatalf("expected 1 hydrated media entry, got %d", len(mediaList))
	}
	m0, _ := mediaList[0].(map[string]interface{})
	wantB64 := base64.StdEncoding.EncodeToString(pngBuf.Bytes())
	if m0["inlineData"] != wantB64 {
		t.Fatalf("hydrated inlineData mismatch")
	}
	if m0["mimeType"] != "image/png" {
		t.Fatalf("hydrated mimeType = %v, want image/png", m0["mimeType"])
	}
}

func TestMarkDraftSentFromPayloadPreservesNewerDivergedDraft(t *testing.T) {
	p, _ := setupIsolatedDraftEnv(t)
	cid := "cid-slow-send-preserve"
	scope := "conv:" + cid

	// User already started typing a brand-new follow-up ("另外用户") while prior slow message was in-flight.
	rNew := doDraftPut(t, p, map[string]any{
		"scopeKey": scope, "baseRev": 0, "deviceId": "ios-1", "deviceLabel": "iPhone",
		"text": "另外用户",
	})
	if rNew.Code != http.StatusOK {
		t.Fatalf("save new draft status=%d", rNew.Code)
	}

	// Prior slow message ("旧的长消息内容") finishes and triggers MarkDraftSentFromPayload.
	oldSendPayload := []byte(`{"cascadeId":"cid-slow-send-preserve","items":[{"text":"旧的长消息内容"}]}`)
	p.MarkDraftSentFromPayload(cid, oldSendPayload)

	draftsMu.Lock()
	d := draftsStore[scope]
	draftsMu.Unlock()
	if d == nil || d.Deleted || d.Text != "另外用户" {
		t.Fatalf("expected newer diverged draft '另外用户' to survive slow send completion, got %+v", d)
	}

	// Sending a message that actually matches "另外用户" DOES tombstone it.
	matchingPayload := []byte(`{"cascadeId":"cid-slow-send-preserve","items":[{"text":"另外用户"}]}`)
	p.MarkDraftSentFromPayload(cid, matchingPayload)
	draftsMu.Lock()
	dAfter := draftsStore[scope]
	draftsMu.Unlock()
	if dAfter == nil || !dAfter.Deleted || dAfter.DeletedReason != "sent" {
		t.Fatalf("expected matching draft to be tombstoned as sent, got %+v", dAfter)
	}
}

func TestMergedDispatchMultiAssetAttributionAndConsolidation(t *testing.T) {
	resetQueueCoordForTest(t)
	p := &Proxy{wsConns: map[*websocket.Conn]struct{}{}}
	cid := "cid-multi-asset"

	attVidLine := "- /Users/dev/Inbox/2026-12/0123456789abcdef-ScreenRecording_07-13.mp4 (mp4, 3.9 MB)"
	attPdfLine := "- /Users/dev/Inbox/2026-12/fedcba9876543210-spec.pdf (pdf, 1.2 MB)"

	p.EnqueueManagedQueueItem(cid, "cmid-1", "MODEL_A", map[string]interface{}{
		"cascadeId": cid,
		"items":     []interface{}{map[string]interface{}{"text": "先看这两张图和规格文档\n\n" + attachmentHeader + "\n" + attPdfLine}},
		"media": []interface{}{
			map[string]interface{}{"inlineData": "QUFB", "mimeType": "image/jpeg"},
			map[string]interface{}{"inlineData": "QkJC", "mimeType": "image/png"},
		},
	})
	p.EnqueueManagedQueueItem(cid, "cmid-2", "MODEL_A", map[string]interface{}{
		"cascadeId": cid,
		"items":     []interface{}{map[string]interface{}{"text": "展开正常，收起不正常\n\n" + attachmentHeader + "\n" + attVidLine}},
		"media": []interface{}{
			// Staged copy of the same video should NOT double-count!
			map[string]interface{}{"uri": "file:///Users/dev/Inbox/.tmp/media-1/0123456789abcdef-ScreenRecording_07-13.mp4", "mimeType": "video/mp4"},
		},
	})
	p.EnqueueManagedQueueItem(cid, "cmid-3", "MODEL_B", map[string]interface{}{
		"cascadeId": cid,
		"items":     []interface{}{map[string]interface{}{"text": ""}},
		"media": []interface{}{
			map[string]interface{}{"inlineData": "Q0ND", "mimeType": "image/webp"},
		},
	})

	queueCoordMu.Lock()
	entries := append([]managedQueueEntry(nil), managedQueues[cid]...)
	queueCoordMu.Unlock()

	merged, model := buildMergedDispatchPayload(entries)
	if model != "MODEL_B" {
		t.Fatalf("model = %q, want MODEL_B", model)
	}
	txt, _ := merged["text"].(string)
	if !strings.Contains(txt, "[1] (图片1、图片2、文档1: spec.pdf) 先看这两张图和规格文档") {
		t.Fatalf("entry 1 missing clear image+doc attribution: %q", txt)
	}
	if !strings.Contains(txt, "[2] (视频1: ScreenRecording_07-13.mp4) 展开正常，收起不正常") {
		t.Fatalf("entry 2 missing deduplicated video attribution: %q", txt)
	}
	if !strings.Contains(txt, "[3] (图片3)") {
		t.Fatalf("media-only entry 3 missing or misnumbered: %q", txt)
	}
	// Attachment header must appear ONLY ONCE, consolidated at the very end!
	if count := strings.Count(txt, attachmentHeader); count != 1 {
		t.Fatalf("expected exactly 1 consolidated attachment header, got %d in %q", count, txt)
	}
	headerPos := strings.Index(txt, attachmentHeader)
	entry3Pos := strings.Index(txt, "[3] (图片3)")
	if headerPos < entry3Pos {
		t.Fatalf("attachment header must follow all numbered entries: header=%d entry3=%d", headerPos, entry3Pos)
	}
	if !strings.Contains(txt[headerPos:], attPdfLine) || !strings.Contains(txt[headerPos:], attVidLine) {
		t.Fatalf("consolidated attachment block missing files: %q", txt[headerPos:])
	}
}

func TestManagedQueueFIFOGuardrailPreventsLineJumping(t *testing.T) {
	resetQueueCoordForTest(t)
	p := &Proxy{wsConns: map[*websocket.Conn]struct{}{}}
	cid := "cid-fifo-guard"

	// Existing queued item 1
	p.EnqueueManagedQueueItem(cid, "cmid-1", "MODEL_A", map[string]interface{}{
		"cascadeId": cid,
		"items":     []interface{}{map[string]interface{}{"text": "先发的任务"}},
	})

	// A newer normal message WITHOUT deliveryStrategy must NOT jump ahead of managed queue!
	normalMsg := map[string]interface{}{
		"cascadeId": cid,
		"items":     []interface{}{map[string]interface{}{"text": "后发的需求"}},
	}
	if !shouldHoldInManagedQueue(p, cid, normalMsg, false) {
		t.Fatalf("expected normal message without deliveryStrategy to be held in FIFO order when queue is non-empty")
	}

	// Explicit force-immediate (deliveryStrategy=1) is still allowed to bypass as user override.
	forceImmediateMsg := map[string]interface{}{
		"cascadeId":        cid,
		"deliveryStrategy": 1,
		"items":            []interface{}{map[string]interface{}{"text": "强行插队"}},
	}
	if shouldHoldInManagedQueue(p, cid, forceImmediateMsg, true) {
		t.Fatalf("expected explicit deliveryStrategy=1 force-immediate to bypass queue hold")
	}
}

func TestFilterQueuedMessagesMatchesMergedDispatchAndDispatchedMarker(t *testing.T) {
	resetQueueCoordForTest(t)
	p := &Proxy{wsConns: map[*websocket.Conn]struct{}{}}
	cid := "cid-dedup-merged"

	q1 := QueuedMessageItem{ID: "mgyq-1", ClientMessageID: "cid-1", Text: "临时加个需求，删掉左上角那个步骤悬浮"}
	q2 := QueuedMessageItem{ID: "mgyq-2", ClientMessageID: "cid-2", Text: "展开队列的往上推正常了，收起队列往下不正常\n\n" + attachmentHeader + "\n- /tmp/a.mp4 (mp4, 3.9 MB)"}

	// Merged user message entered trajectory with a brand-new dispatch clientMessageId
	allMsgs := []CascadeMessageItem{
		{
			ID:              "step-10",
			Type:            "user",
			ClientMessageID: "dispatch-merged-999",
			Text:            "[1] 临时加个需求，删掉左上角那个步骤悬浮\n\n[2] (视频1: a.mp4) 展开队列的往上推正常了，收起队列往下不正常\n\n" + attachmentHeader + "\n- /tmp/a.mp4 (mp4, 3.9 MB)",
		},
	}
	remaining := p.FilterQueuedMessagesAgainstTrajectory(cid, []QueuedMessageItem{q1, q2}, nil, allMsgs)
	if len(remaining) != 0 {
		t.Fatalf("expected merged items to be filtered once merged prompt is in trajectory, got %+v", remaining)
	}

	// Recently dispatched marker suppresses stale upstream echo immediately before trajectory updates
	queueCoordMu.Lock()
	recordDispatchedEntriesLocked(cid, []managedQueueEntry{{ID: "mgyq-3", ClientMessageID: "cid-3", Text: "刚点立即发送的条目"}})
	queueCoordMu.Unlock()
	mergedOut := p.MergeWithManagedQueuedMessages(cid, []QueuedMessageItem{{ID: "upstream-echo", ClientMessageID: "cid-3", Text: "刚点立即发送的条目"}})
	if len(mergedOut) != 0 {
		t.Fatalf("expected recently dispatched item to be suppressed immediately, got %+v", mergedOut)
	}
}

func TestManagedQueue_DispatchingStateMachineLockAndRecovery(t *testing.T) {
	resetQueueCoordForTest(t)
	cid := "cid-dispatch-sm-1"

	releaseUpstream := make(chan struct{})
	sendStarted := make(chan struct{}, 1)
	p := newFakeLSProxy(t, func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		if strings.HasSuffix(r.URL.Path, "/SendUserCascadeMessage") {
			select {
			case sendStarted <- struct{}{}:
			default:
			}
			<-releaseUpstream
			_, _ = w.Write([]byte(`{}`))
			return
		}
		_, _ = w.Write([]byte(`{}`))
	})

	sigBefore := p.ManagedQueueSignature(cid)
	if sigBefore != "" {
		t.Fatalf("expected empty ManagedQueueSignature initially, got %q", sigBefore)
	}
	p.EnqueueManagedQueueItem(cid, "cmid-sm-1", "MODEL_A", map[string]interface{}{
		"cascadeId": cid,
		"items":     []interface{}{map[string]interface{}{"text": "queued prompt"}},
	})
	sigQueued := p.ManagedQueueSignature(cid)
	if sigQueued == "" || sigQueued == sigBefore {
		t.Fatalf("expected ManagedQueueSignature to change after enqueue, got %q", sigQueued)
	}

	// Manual dispatch marks entry as "dispatching" on disk without deleting it before upstream 2xx.
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/gateway/queue-mode/dispatch",
		strings.NewReader(`{"cascadeId":"`+cid+`","scope":"all","dispatchClientMessageId":"disp-sm-1"}`))
	p.HandleQueueModeDispatch(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("manual dispatch status=%d body=%s", rec.Code, rec.Body.String())
	}

	select {
	case <-sendStarted:
	case <-time.After(2 * time.Second):
		t.Fatal("timed out waiting for upstream SendUserCascadeMessage")
	}

	// While in flight: UI hides dispatching item, disk retains it as "dispatching", and concurrent dispatch gets 409.
	if visible := p.GetManagedQueuedMessages(cid); len(visible) != 0 {
		t.Fatalf("expected dispatching item hidden from GetManagedQueuedMessages, got %+v", visible)
	}
	queueCoordMu.Lock()
	inFlightEntries := append([]managedQueueEntry(nil), managedQueues[cid]...)
	queueCoordMu.Unlock()
	if len(inFlightEntries) != 1 || inFlightEntries[0].State != managedQueueStateDispatching || inFlightEntries[0].DispatchClientMessageID != "disp-sm-1" {
		t.Fatalf("expected 1 dispatching entry retained until 2xx, got %+v", inFlightEntries)
	}

	recDup := httptest.NewRecorder()
	reqDup := httptest.NewRequest(http.MethodPost, "/gateway/queue-mode/dispatch",
		strings.NewReader(`{"cascadeId":"`+cid+`","scope":"all"}`))
	p.HandleQueueModeDispatch(recDup, reqDup)
	if recDup.Code != http.StatusConflict {
		t.Fatalf("expected 409 Conflict for concurrent manual dispatch, got %d body=%s", recDup.Code, recDup.Body.String())
	}

	close(releaseUpstream)
	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		queueCoordMu.Lock()
		n := len(managedQueues[cid])
		busy := dispatchingCascades[cid]
		queueCoordMu.Unlock()
		if n == 0 && !busy {
			break
		}
		time.Sleep(15 * time.Millisecond)
	}
	queueCoordMu.Lock()
	afterCount := len(managedQueues[cid])
	queueCoordMu.Unlock()
	if afterCount != 0 {
		t.Fatalf("expected entry removed from managedQueues after 2xx, got %d", afterCount)
	}

	// Crash-recovery reconciliation: landed entry is finalized; missing entry reverts to "queued".
	cidLanded := "cid-recover-landed"
	cidMissing := "cid-recover-missing"
	pRec := newFakeLSProxy(t, func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		if strings.HasSuffix(r.URL.Path, "/GetCascadeTrajectory") {
			var body map[string]string
			_ = json.NewDecoder(r.Body).Decode(&body)
			if body["cascadeId"] == cidLanded {
				_, _ = w.Write([]byte(`{"status":"CASCADE_RUN_STATUS_IDLE","trajectory":{"cascadeId":"` + cidLanded + `","steps":[{"type":"CORTEX_STEP_TYPE_USER_INPUT","status":"CORTEX_STEP_STATUS_DONE","userInput":{"clientMessageId":"disp-landed-1","items":[{"text":"already sent"}]}}]}}`))
				return
			}
			_, _ = w.Write([]byte(`{"status":"CASCADE_RUN_STATUS_IDLE","trajectory":{"cascadeId":"` + cidMissing + `","steps":[]}}`))
			return
		}
		_, _ = w.Write([]byte(`{}`))
	})
	queueCoordMu.Lock()
	ensureQueueCoordLoadedLocked()
	managedQueues[cidLanded] = []managedQueueEntry{{
		ID: "mgyq-landed", CascadeID: cidLanded, Text: "already sent",
		State: managedQueueStateDispatching, DispatchClientMessageID: "disp-landed-1", DispatchedAtMs: time.Now().UnixMilli(),
		Payload: map[string]interface{}{"cascadeId": cidLanded},
	}}
	managedQueues[cidMissing] = []managedQueueEntry{{
		ID: "mgyq-missing", CascadeID: cidMissing, Text: "never arrived",
		State: managedQueueStateDispatching, DispatchClientMessageID: "disp-missing-1", DispatchedAtMs: time.Now().UnixMilli(),
		Payload: map[string]interface{}{"cascadeId": cidMissing},
	}}
	persistManagedQueuesLocked()
	queueCoordMu.Unlock()

	pRec.reconcileStaleDispatchingForCascade(cidLanded)
	pRec.reconcileStaleDispatchingForCascade(cidMissing)

	queueCoordMu.Lock()
	landedLeft := len(managedQueues[cidLanded])
	missingEntries := append([]managedQueueEntry(nil), managedQueues[cidMissing]...)
	queueCoordMu.Unlock()
	if landedLeft != 0 {
		t.Fatalf("expected landed stale dispatching entry finalized, got %d", landedLeft)
	}
	if len(missingEntries) != 1 || missingEntries[0].State != managedQueueStateQueued || missingEntries[0].DispatchClientMessageID != "" {
		t.Fatalf("expected unconfirmed stale dispatching entry reverted to queued, got %+v", missingEntries)
	}
}

func TestManagedQueue_PauseAndResumeOnRevert(t *testing.T) {
	resetQueueCoordForTest(t)
	p := &Proxy{wsConns: map[*websocket.Conn]struct{}{}}
	cid := "cid-revert-pause-1"

	item := p.EnqueueManagedQueueItem(cid, "cmid-rp-1", "MODEL_A", map[string]interface{}{
		"cascadeId": cid,
		"items":     []interface{}{map[string]interface{}{"text": "hold after revert"}},
	})
	p.PauseManagedQueueForRevert(cid)
	if !p.IsManagedQueuePausedByRevert(cid) {
		t.Fatal("expected IsManagedQueuePausedByRevert to be true")
	}
	if visible := p.GetManagedQueuedMessages(cid); len(visible) != 1 {
		t.Fatalf("expected paused queue item to remain visible in UI, got %d", len(visible))
	}

	// Auto-dispatch must be skipped while paused by revert.
	p.TryDispatchManagedQueueAsync(cid, &TrajectoryDetails{Status: "CASCADE_RUN_STATUS_IDLE"})
	queueCoordMu.Lock()
	dispatching := dispatchingCascades[cid]
	queueCoordMu.Unlock()
	if dispatching {
		t.Fatal("expected TryDispatchManagedQueueAsync to skip auto-dispatch while pausedByRevert is set")
	}

	// Removing all queued items clears pausedByRevert automatically.
	if !p.RemoveManagedQueueItem(cid, item.ID, "") {
		t.Fatal("expected RemoveManagedQueueItem to succeed")
	}
	if p.IsManagedQueuePausedByRevert(cid) {
		t.Fatal("expected pausedByRevert cleared once all queued items removed")
	}
}
