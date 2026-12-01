package proxy

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestConversationOrderSyncRoundTrip(t *testing.T) {
	t.Setenv("HOME", t.TempDir())
	p := &Proxy{}

	// 1. Initial GET returns default activity mode and updatedAtMs == 0
	rec := httptest.NewRecorder()
	p.HandleConversationOrder(rec, httptest.NewRequest(http.MethodGet, "/gateway/conversation-order", nil))
	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", rec.Code)
	}
	var initial ConversationOrderStatusResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &initial); err != nil {
		t.Fatalf("unmarshal initial: %v", err)
	}
	if initial.OrderMode != ConversationOrderModeActivity || initial.UpdatedAtMs != 0 {
		t.Fatalf("unexpected initial state: %+v", initial)
	}
	if initial.WebProjectsFolderSortBy != "last_updated" {
		t.Fatalf("expected default webProjectsFolderSortBy=last_updated, got %q", initial.WebProjectsFolderSortBy)
	}

	// 2. iOS posts canonical folder IDs and per-folder conversation order
	iosPatch := map[string]interface{}{
		"orderMode":         "creation",
		"pinnedFolderIds":   []string{"project:pid-rec", "chat"},
		"customFolderOrder": []string{"project:pid-mgy", "project:pid-rec", "chat"},
		"customConversationOrder": map[string][]string{
			"project:pid-rec": {"cid-2", "cid-1"},
			"chat":            {"cid-chat-1"},
		},
	}
	body, _ := json.Marshal(iosPatch)
	rec2 := httptest.NewRecorder()
	p.HandleConversationOrder(rec2, httptest.NewRequest(http.MethodPost, "/gateway/conversation-order", bytes.NewReader(body)))
	if rec2.Code != http.StatusOK {
		t.Fatalf("expected 200 on POST, got %d: %s", rec2.Code, rec2.Body.String())
	}
	var afterIOS ConversationOrderStatusResponse
	if err := json.Unmarshal(rec2.Body.Bytes(), &afterIOS); err != nil {
		t.Fatalf("unmarshal afterIOS: %v", err)
	}
	if afterIOS.OrderMode != "creation" || afterIOS.UpdatedAtMs <= 0 {
		t.Fatalf("unexpected afterIOS: %+v", afterIOS)
	}
	if len(afterIOS.WebProjectsOrder) != 2 || afterIOS.WebProjectsOrder[0] != "pid-mgy" || afterIOS.WebProjectsOrder[1] != "pid-rec" {
		t.Fatalf("unexpected WebProjectsOrder: %+v", afterIOS.WebProjectsOrder)
	}
	if afterIOS.WebProjectsFolderSortBy != "custom" {
		t.Fatalf("expected webProjectsFolderSortBy=custom, got %q", afterIOS.WebProjectsFolderSortBy)
	}

	// 3. Web posts updated flat conversation order and switches back to activity
	webPatch := map[string]interface{}{
		"orderMode":                    "activity",
		"webProjectsFolderSortBy":      "last_updated",
		"webProjectsConversationOrder": []string{"cid-1", "cid-2", "cid-new"},
	}
	webBody, _ := json.Marshal(webPatch)
	rec3 := httptest.NewRecorder()
	p.HandleConversationOrder(rec3, httptest.NewRequest(http.MethodPost, "/gateway/conversation-order", bytes.NewReader(webBody)))
	if rec3.Code != http.StatusOK {
		t.Fatalf("expected 200 on Web POST, got %d", rec3.Code)
	}
	var afterWeb ConversationOrderStatusResponse
	if err := json.Unmarshal(rec3.Body.Bytes(), &afterWeb); err != nil {
		t.Fatalf("unmarshal afterWeb: %v", err)
	}
	if afterWeb.OrderMode != "activity" {
		t.Fatalf("expected activity mode, got %q", afterWeb.OrderMode)
	}
	if gotRec := afterWeb.CustomConversationOrder["project:pid-rec"]; len(gotRec) != 2 || gotRec[0] != "cid-1" || gotRec[1] != "cid-2" {
		t.Fatalf("expected project:pid-rec re-ranked to [cid-1 cid-2], got %+v", gotRec)
	}
	if gotFlat := afterWeb.CustomConversationOrder["__flat__"]; len(gotFlat) != 4 || gotFlat[0] != "cid-1" || gotFlat[1] != "cid-2" || gotFlat[2] != "cid-new" || gotFlat[3] != "cid-chat-1" {
		t.Fatalf("expected __flat__ to preserve other folder order while ranking [cid-1 cid-2 cid-new cid-chat-1], got %+v", gotFlat)
	}
}

func TestScriptCheckSkipsChineseWithCodeTokensAndLinks(t *testing.T) {
	alreadyZh := []string{
		"正在读取 Record.tsx",
		"**对话结束后...**：在 [l10n_patches.go](file:///Users/baiya-mac/work/multigravity/internal/proxy/l10n_patches.go) 完成修复",
		"REC vNext 完整版 (Carbon High Fork :5194)",
		"QA-B测试",
	}
	for _, sample := range alreadyZh {
		if stepDetailNeedsTranslation(sample, "zh-Hans") {
			t.Errorf("expected stepDetailNeedsTranslation(%q, zh-Hans) == false", sample)
		}
		if titleNeedsTranslation(sample, "zh-Hans") {
			t.Errorf("expected titleNeedsTranslation(%q, zh-Hans) == false", sample)
		}
	}

	englishSamples := []string{
		"I am waiting for the remaining interactive QA checks on #/calendar, #/goals, #/shopping, and the mobile drawers to finish.",
		"Configure private LAN and Tailscale domain gateways",
		"Translation Benchmark Report",
	}
	for _, sample := range englishSamples {
		if !stepDetailNeedsTranslation(sample, "zh-Hans") {
			t.Errorf("expected stepDetailNeedsTranslation(%q, zh-Hans) == true", sample)
		}
	}
}
