package proxy

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestFileTransferPrefsAndStreamingDownloadLimits(t *testing.T) {
	tmpDir := t.TempDir()
	t.Setenv("HOME", tmpDir)
	t.Setenv("USERPROFILE", tmpDir)
	ResetFileTransferPrefsCache()
	t.Cleanup(ResetFileTransferPrefsCache)

	p := &Proxy{}

	// 1. Default limits: MaxPreviewMB=50, MaxDownloadMB=0 (unlimited)
	getRec := httptest.NewRequest(http.MethodGet, "/gateway/file-limits", nil)
	w1 := httptest.NewRecorder()
	p.HandleFileLimits(w1, getRec)
	if w1.Code != http.StatusOK {
		t.Fatalf("GET /gateway/file-limits status = %d", w1.Code)
	}
	var prefs FileTransferPrefs
	if err := json.Unmarshal(w1.Body.Bytes(), &prefs); err != nil {
		t.Fatal(err)
	}
	if prefs.MaxPreviewMB != 50 || prefs.MaxDownloadMB != 0 {
		t.Fatalf("unexpected default prefs: %+v", prefs)
	}

	// 2. Update limits via POST
	postBody := []byte(`{"maxPreviewMB":20,"maxDownloadMB":200}`)
	w2 := httptest.NewRecorder()
	p.HandleFileLimits(w2, httptest.NewRequest(http.MethodPost, "/gateway/file-limits", bytes.NewReader(postBody)))
	if w2.Code != http.StatusOK {
		t.Fatalf("POST /gateway/file-limits status = %d: %s", w2.Code, w2.Body.String())
	}
	if got := GetActiveFileTransferPrefs(); got.MaxPreviewMB != 20 || got.MaxDownloadMB != 200 {
		t.Fatalf("updated prefs = %+v, want 20 / 200", got)
	}

	// 3. Verify patchDesktopFileLimits replaces all 5 signatures cleanly
	var rawParts []string
	for _, sig := range desktopFileLimitPatches {
		rawParts = append(rawParts, sig[0])
	}
	patched := string(patchDesktopFileLimits([]byte(strings.Join(rawParts, "\n"))))
	if !strings.Contains(patched, "window.__mgyPreviewLimitBytes") || !strings.Contains(patched, "window.__mgyRenderDirectDownloadBtn") {
		t.Fatalf("expected file limit hooks in patched bundle, got: %s", patched)
	}

	// 4. Verify HandleFileRaw ?download=1 forces attachment disposition & X-File-Size
	inboxDir := filepath.Join(tmpDir, "inbox")
	t.Setenv("MGY_INBOX_DIR", inboxDir)
	if err := os.MkdirAll(inboxDir, 0o755); err != nil {
		t.Fatal(err)
	}
	samplePath := filepath.Join(inboxDir, "demo.mp4")
	if err := os.WriteFile(samplePath, []byte("0123456789"), 0o644); err != nil {
		t.Fatal(err)
	}
	wDl := httptest.NewRecorder()
	reqDl := httptest.NewRequest(http.MethodGet, "/api/v1/files/raw?uri="+samplePath+"&download=1", nil)
	p.HandleFileRaw(wDl, reqDl)
	if wDl.Code != http.StatusOK {
		t.Fatalf("HandleFileRaw status = %d: %s", wDl.Code, wDl.Body.String())
	}
	if !strings.HasPrefix(wDl.Header().Get("Content-Disposition"), "attachment;") {
		t.Fatalf("expected attachment Content-Disposition, got %q", wDl.Header().Get("Content-Disposition"))
	}
	if wDl.Header().Get("X-File-Size") != "10" {
		t.Fatalf("expected X-File-Size=10, got %q", wDl.Header().Get("X-File-Size"))
	}
}
