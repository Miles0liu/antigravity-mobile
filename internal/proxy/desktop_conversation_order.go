package proxy

import (
	"bytes"
	_ "embed"
	"strconv"
	"strings"
)

//go:embed desktop_conversation_order.js
var desktopConversationOrderJS string

// The desktop workbench is served by Antigravity. These signatures target the
// 2.36.0 list comparators, settings, and sidebar reordering hooks. The workbench
// still owns the saved order and the drag-and-drop engine. Leave its bundle
// intact when any signature changes.
var desktopConversationOrderPatches = [][2]string{
	{
		`function r6(a,b,c){return b==="custom"?`,
		`function r6(a,b,c){if(mgyDesktopConversationOrder.byCreation)return mgyDesktopConversationOrder.sortRows(a,c??[]);return b==="custom"?`,
	},
	{
		`function ozd(a,b,c){return Tdd(a,{sortMode:b,`,
		`function ozd(a,b,c){if(mgyDesktopConversationOrder.byCreation)return mgyDesktopConversationOrder.sortRows(a,c??[]);return Tdd(a,{sortMode:b,`,
	},
	{
		`[d]=SBc(),f=Bl(g=>{if(d==="custom")return fzd;`,
		`[d]=SBc(),f=Bl(g=>{if(d==="custom"&&!mgyDesktopConversationOrder.byCreation)return fzd;`,
	},
	{
		`(g[l]=d==="last_user_prompt"?so(k)??0:to(k)??0);`,
		`(g[l]=mgyDesktopConversationOrder.byCreation?mgyDesktopConversationOrder.creationTime(k):d==="last_user_prompt"?so(k)??0:to(k)??0);`,
	},
	{
		`return d!=="custom"?Tdd(g,{sortMode:d,conversationIds:[]},h=>h,h=>f[h]??0):izd(g,c)`,
		`if(mgyDesktopConversationOrder.byCreation)return Tdd(g,{sortMode:"custom",conversationIds:c},h=>h,h=>f[h]??-Infinity);return d!=="custom"?Tdd(g,{sortMode:d,conversationIds:[]},h=>h,h=>f[h]??0):izd(g,c)`,
	},
	{
		`function sHc(a,b,c){return c==="last_user_prompt"?`,
		`function sHc(a,b,c){if(mgyDesktopConversationOrder.byCreation)return mgyDesktopConversationOrder.sortIDs(b,d=>mgyDesktopConversationOrder.creationTime(a?.summaries?.[d]));return c==="last_user_prompt"?`,
	},
	{
		`title:"General",description:"Configure agent execution, queued message delivery, and permissions."},F.createElement("div",{className:"space-y-6"},`,
		`title:"General",description:"Configure agent execution, queued message delivery, and permissions."},F.createElement("div",{className:"space-y-6"},mgyDesktopConversationOrder.control(F.createElement),`,
	},
	{
		`,oa=I&&a==="sidebar"&&`,
		`,oa=!mgyDesktopConversationOrder.byCreation&&I&&a==="sidebar"&&`,
	},
	{
		`,va=oa?S?"last_user_prompt":"last_updated":ba,`,
		`,va=mgyDesktopConversationOrder.byCreation?"custom":oa?S?"last_user_prompt":"last_updated":ba,`,
	},
	{
		`var va=Mdd(Y[oa.id]?.sortMode)??"last_updated";`,
		`var va=mgyDesktopConversationOrder.byCreation?"custom":Mdd(Y[oa.id]?.sortMode)??"last_updated";`,
	},
	{
		`var Sa=(0,F.useCallback)(fb=>{fb==="custom"&&ma.length===0`,
		`var Sa=(0,F.useCallback)(fb=>{if(mgyDesktopConversationOrder.byCreation&&fb!=="custom"){da(fb);mgyDesktopConversationOrder.changeMode("activity");return}fb==="custom"&&ma.length===0`,
	},
	{
		`getReorder:N=>{if(N.dropTarget)return{kind:"split",target:N.dropTarget};`,
		`getReorder:N=>{if(N.dropTarget)return mgyDesktopConversationOrder.byCreation?null:{kind:"split",target:N.dropTarget};`,
	},
	{
		`var U=h(Q),V=Q===P;if(!V||U&&S!==R){`,
		`var U=h(Q),V=Q===P;if((!mgyDesktopConversationOrder.byCreation||V)&&(!V||U&&S!==R)){`,
	},
	{
		`c=c[d+h];if(!c)return null;b=b==="up"?c.rowIds.length:0;`,
		`if(mgyDesktopConversationOrder.byCreation)return null;c=c[d+h];if(!c)return null;b=b==="up"?c.rowIds.length:0;`,
	},
	{
		`var cAd=(a,b,c,d,f=()=>!1)=>{`,
		`var cAd=(a,b,c,d,f=()=>!1)=>{if(mgyDesktopConversationOrder.byCreation)return mgyDesktopConversationOrder.sortFoldersByCreation(a,b,d,f);`,
	},
	{
		`[ta,za]=pk("projectsFolderSortBy",DBc,HBc,"custom")`,
		`[ta,za]=pk("projectsFolderSortBy",DBc,HBc,"last_updated")`,
	},
	{
		`!Pa||Z||ta!=="custom"||qa.length>0||ua.length===0||xa(cAd(ua,ea,va,Aa,ra))`,
		`!Pa||Z||ta!=="custom"||!mgyDesktopConversationOrder.hasExplicitFolderOrder()||qa.length>0||ua.length===0||xa(cAd(ua,ea,va,Aa,ra))`,
	},
	{
		`var Qa=(0,F.useMemo)(()=>{if(ta==="last_updated"||ta==="last_user_prompt")return cAd(Ba,ha,ta,Aa,ra).map(bj);`,
		`var Qa=(0,F.useMemo)(()=>{if(mgyDesktopConversationOrder.lockFolderOrder)return mgyDesktopConversationOrder.orderFoldersSticky(Ba,ha,Aa,ra).map(bj);if(ta==="last_updated"||ta==="last_user_prompt")return cAd(Ba,ha,ta,Aa,ra).map(bj);`,
	},
	{
		`h==="last_updated"||h==="last_user_prompt"?A.sort((M,N)=>M.lastUpdated!==N.lastUpdated?N.lastUpdated-M.lastUpdated:M.label.localeCompare(N.label)):A.sort((M,N)=>M.label.localeCompare(N.label));`,
		`mgyDesktopConversationOrder.lockFolderOrder||(h==="last_updated"||h==="last_user_prompt"?A.sort((M,N)=>M.lastUpdated!==N.lastUpdated?N.lastUpdated-M.lastUpdated:M.label.localeCompare(N.label)):A.sort((M,N)=>M.label.localeCompare(N.label)));`,
	},
	{
		`h==="last_updated"||h==="last_user_prompt"?v.sort((L,M)=>L.lastUpdated!==M.lastUpdated?M.lastUpdated-L.lastUpdated:L.sortLabel.localeCompare(M.sortLabel)):v.sort((L,M)=>L.sortLabel.localeCompare(M.sortLabel))`,
		`mgyDesktopConversationOrder.lockFolderOrder?mgyDesktopConversationOrder.sortUnindexedFolders(v,d):(h==="last_updated"||h==="last_user_prompt"?v.sort((L,M)=>L.lastUpdated!==M.lastUpdated?M.lastUpdated-L.lastUpdated:L.sortLabel.localeCompare(M.sortLabel)):v.sort((L,M)=>L.sortLabel.localeCompare(M.sortLabel)))`,
	},
}

func patchDesktopConversationOrder(raw []byte, lang string) []byte {
	pairs := make([]string, 0, len(desktopConversationOrderPatches)*2)
	for _, patch := range desktopConversationOrderPatches {
		if bytes.Count(raw, []byte(patch[0])) != 1 {
			return raw
		}
		pairs = append(pairs, patch[0], patch[1])
	}
	var result strings.Builder
	result.Grow(len(raw) + len(desktopConversationOrderJS) + 1024)
	result.WriteString(strings.TrimSpace(desktopConversationOrderJS))
	result.WriteString("(" + strconv.Quote(lang) + ");\n")
	_, _ = strings.NewReplacer(pairs...).WriteString(&result, string(raw))
	return []byte(result.String())
}
