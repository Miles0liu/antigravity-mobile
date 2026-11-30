package proxy

import (
	"bytes"
	"strings"
	"testing"
)

func TestPatchDesktopConversationOrderIsAtomic(t *testing.T) {
	signatures := make([]string, 0, len(desktopConversationOrderPatches))
	for _, patch := range desktopConversationOrderPatches {
		signatures = append(signatures, patch[0])
	}

	full := []byte(strings.Join(signatures, "\n"))
	patched := patchDesktopConversationOrder(full, "zh")
	for _, patch := range desktopConversationOrderPatches {
		if !bytes.Contains(patched, []byte(patch[1])) {
			t.Fatalf("patch missing for %q", patch[0])
		}
	}
	if !bytes.Contains(patched, []byte(`})("zh");`)) {
		t.Fatal("the settings controller must use the workbench language")
	}

	for _, edition := range [][]byte{
		[]byte(strings.Join(signatures[1:], "\n")),
		append(bytes.Clone(full), signatures[0]...),
	} {
		if got := patchDesktopConversationOrder(edition, "zh"); !bytes.Equal(edition, got) {
			t.Fatal("missing or ambiguous bundle signatures must leave the bundle intact")
		}
	}
}
