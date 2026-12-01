package proxy

import (
	"bytes"
	"strings"
)

// desktopFileLimitPatches replaces Antigravity Desktop's hardcoded 20MB / 200MB in-memory
// readFile limits with user-configurable inline preview limits, blocks oversized inline preview
// cleanly without buffering into JS memory, and injects a zero-memory streaming download action
// backed by GET /api/v1/files/raw?download=1.
var desktopFileLimitPatches = [][2]string{
	{
		`let g,h=c5a.test(a.path.split("#")[0].split("?")[0]),k=h?209715200:20971520;try{g=f(await d(b.stat(a.toString(),{...c,maxContentBytes:h?0:20971520})))}`,
		`let g,h=c5a.test(a.path.split("#")[0].split("?")[0]),k=window.__mgyPreviewLimitBytes?window.__mgyPreviewLimitBytes(h):(h?209715200:20971520),_mgyStatMax=Math.min(k,20971520);try{g=f(await d(b.stat(a.toString(),{...c,maxContentBytes:h?0:_mgyStatMax})))}`,
	},
	{
		"if(g&&g.size>k)return{type:\"error\",error:`File exceeds the ${k/1048576}MB display limit (${Math.ceil(g.size/1048576)}MB), so it can't be opened or downloaded here.`};",
		"if(g&&g.size>k)return{type:\"error\",error:window.__mgyPreviewBlockedMsg?window.__mgyPreviewBlockedMsg(g.size,k):`File exceeds the ${Math.round(k/1048576)}MB preview limit (${Math.ceil(g.size/1048576)}MB). Inline preview is disabled; use Direct Download below.`,mgyDownloadUri:a.toString(),mgyFileSize:g.size,mgyConvId:c?.conversationId};",
	},
	{
		`if(f+h.byteLength>209715200)throw Error("File exceeds the 200MB display limit, so it can't be opened or downloaded here.");`,
		`var _mgySrbCap=window.__mgyPreviewLimitBytes?window.__mgyPreviewLimitBytes(!0):209715200;if(f+h.byteLength>_mgySrbCap)throw Error(window.__mgyPreviewBlockedMsg?window.__mgyPreviewBlockedMsg(f+h.byteLength,_mgySrbCap):"File exceeds the preview limit.");`,
	},
	{
		"a.type===\"error\"&&a.error&&F.createElement(\"p\",{className:\" text-secondary-foreground mt-4 max-w-full px-16\"},\na.error)",
		"a.type===\"error\"&&a.error&&F.createElement(\"p\",{className:\" text-secondary-foreground mt-4 max-w-full px-16\"},\na.error),a.type===\"error\"&&a.mgyDownloadUri&&window.__mgyRenderDirectDownloadBtn&&window.__mgyRenderDirectDownloadBtn(F,a.mgyDownloadUri,a.mgyConvId,a.mgyFileSize)",
	},
	{
		`if(q?.type==="exists"&&q.data.kind==="binary"&&a){var qa=QE(Zf(a))`,
		`if(a&&window.__mgyTriggerDirectDownload&&window.__mgyTriggerDirectDownload(a,n??p,q?.version?.size))return;if(q?.type==="exists"&&q.data.kind==="binary"&&a){var qa=QE(Zf(a))`,
	},
}

func patchDesktopFileLimits(raw []byte) []byte {
	pairs := make([]string, 0, len(desktopFileLimitPatches)*2)
	for _, p := range desktopFileLimitPatches {
		if bytes.Count(raw, []byte(p[0])) == 1 {
			pairs = append(pairs, p[0], p[1])
		}
	}
	if len(pairs) == 0 {
		return raw
	}
	return []byte(strings.NewReplacer(pairs...).Replace(string(raw)))
}
