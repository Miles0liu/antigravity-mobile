(() => {
  if (window.__MGY_DESKTOP_POWER_TOOLS_LOADED__) return;
  window.__MGY_DESKTOP_POWER_TOOLS_LOADED__ = true;

  const UI_LANG = String(window.__MGY_DESKTOP_LANG__ || "zh").toLowerCase();
  const IS_EN = UI_LANG === "en";
  const IS_JA = UI_LANG === "ja";
  const IS_ZH_HANT = UI_LANG === "zh-hant";

  // Crisp monochrome stroke SVGs matching Antigravity native icon weight (zero emojis anywhere)
  const ICONS = {
    toc: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
    up: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`,
    down: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    arrowDown: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>`,
    toTop: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14"/><path d="m18 13-6-6-6 6"/><path d="M12 7v13"/></svg>`,
    toBottom: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20h14"/><path d="m18 11-6 6-6-6"/><path d="M12 17V4"/></svg>`,
    chevronRight: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
    chevronDownSm: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
    chart: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    refresh: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`,
    close: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    closeSm: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    edit: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
    reply: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 10 4 15 9 20"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/></svg>`,
    compress: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
    search: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    checkCircle: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    bell: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
    alertCircle: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
  };

  const T = IS_EN ? {
    turnFmt: (cur, tot) => `${cur} / ${tot}`,
    turnTip: (cur, tot) => `Turn ${cur} of ${tot} · Conversation Outline`,
    outlineTitle: "Conversation Outline",
    filterPh: "Filter turns or chapters...",
    jumpTop: "Top",
    jumpBottom: "Bottom",
    prevTurn: "Previous turn",
    nextTurn: "Next turn / Scroll to bottom",
    toolsUnit: (n) => `${n} tools`,
    noTurns: "No turns yet",
    ctxTitle: "Context Window & Token Usage",
    ctxUsed: "Context Window",
    ctxCompacted: (n) => `Compacted${n > 1 ? " x" + n : ""}`,
    turnIn: "Last Input",
    turnOut: "Last Output",
    turnCache: "Cache Read",
    turnThink: "Thinking",
    sessTotal: "Session Total",
    sessSplitTitle: "Session Token Breakdown",
    sessMainLabel: (steps) => steps > 0 ? `Main Chat (${steps} steps)` : "Main Chat",
    sessSubLabel: (n, steps) => steps > 0 ? `Subagents ×${n} (${steps} steps)` : `Subagents ×${n}`,
    cacheHit: "Cache Hit Rate",
    genSpeed: "Gen Speed",
    estCost: "Est. API Value",
    composition: "Context Composition",
    topSteps: "Highest Token Steps",
    compactBtn: "Compact Context Now (/compact)",
    compactSending: "Starting /compact...",
    compactSentTitle: "Compacting Context",
    compactSentBody: "Triggered /compact for this conversation.",
    compactFailBody: "Failed to trigger /compact. Please try again.",
    ctxLoadingTip: "Loading context usage...",
    cockpitTitle: "Accounts, Quotas & Token Analytics",
    tabAccounts: "Accounts & Quotas",
    tabTokens: "Token History & ROI",
    tabNotif: "Browser Alerts",
    refresh: "Refresh",
    refreshing: "Refreshing...",
    maskEmail: "Mask emails",
    currentBadge: "Active",
    switchBtn: "Switch Account",
    switching: "Switching...",
    switchConfirm: (em) => `Switch active Antigravity account to ${em}?`,
    paceOk: "Healthy pace",
    paceFast: "Fast burn",
    w5h: "5-Hour",
    wWeek: "Weekly",
    kpiToday: "Today",
    kpi7d: "Last 7 Days",
    kpiMonth: "This Month",
    kpiValue: "Est. API Value",
    dailyChart: "Daily Token Trend (Last 14 Days)",
    modelRank: "Usage by Model",
    nextSugLabel: "Follow-up",
    editTip: "Insert into composer to edit",
    dismissTip: "Dismiss suggestions",
    notifSecTitle: "Browser Live Alerts",
    notifEnable: "Task completion & approval alerts",
    notifEnableDesc: "Notify when a background conversation finishes, needs approval, or encounters an error.",
    notifSound: "Alert chime",
    notifSoundDesc: "Play a subtle audio chime on state transitions (works on LAN HTTP as well).",
    notifSysPerm: "System Desktop Notification",
    notifGrantBtn: "Allow",
    notifTestBtn: "Send Test",
    notifGranted: "Allowed",
    notifDenied: "Blocked by browser",
    notifInsecure: "LAN HTTP mode (chime + tab title blink + in-app toast active)",
    notifDoneTitle: "Task Completed",
    notifActionTitle: "Approval Required",
    notifErrorTitle: "Execution Error",
    notifClickView: "View conversation",
    notifTestBody: "Browser alert chime, title indicator, and toast banner are working.",
    copiedToast: "Copied to clipboard",
    filePreviewTitle: "Inline preview size limit",
    filePreviewDesc: "Files above this limit disable inline preview to protect browser memory and offer direct download only.",
    fileDownloadTitle: "Max single-file download limit",
    fileDownloadDesc: "Streamed directly from gateway disk without JS memory buffering.",
    fileUnlimited: "Unlimited",
    previewBlockedMsg: (sizeMB, capMB) => `File size (${sizeMB} MB) exceeds the ${capMB} MB inline preview limit. Preview is disabled; please download directly below.`,
    downloadBlockedMsg: (sizeMB, capMB) => `File (${sizeMB} MB) exceeds your ${capMB} MB download limit. You can raise it in Settings -> General.`,
    directDownloadBtn: (sizeMB) => sizeMB > 0 ? `Direct Download (${sizeMB} MB)` : "Direct Download"
  } : IS_JA ? {
    turnFmt: (cur, tot) => `${cur} / ${tot}`,
    turnTip: (cur, tot) => `${cur}/${tot} ターン · 会話アウトライン`,
    outlineTitle: "会話アウトライン",
    filterPh: "プロンプトや章を検索...",
    jumpTop: "先頭",
    jumpBottom: "末尾",
    prevTurn: "前のターン",
    nextTurn: "次のターン / 末尾へ",
    toolsUnit: (n) => `ツール ${n}`,
    noTurns: "まだターンがありません",
    ctxTitle: "コンテキストとトークン詳細",
    ctxUsed: "コンテキスト使用量",
    ctxCompacted: (n) => `圧縮済み${n > 1 ? " x" + n : ""}`,
    turnIn: "直近入力",
    turnOut: "直近出力",
    turnCache: "キャッシュ読取",
    turnThink: "思考トークン",
    sessTotal: "セッション累計",
    sessSplitTitle: "累計トークン内訳",
    sessMainLabel: (steps) => steps > 0 ? `メイン会話 (${steps} ステップ)` : "メイン会話",
    sessSubLabel: (n, steps) => steps > 0 ? `サブエージェント ×${n} (${steps} ステップ)` : `サブエージェント ×${n}`,
    cacheHit: "キャッシュ効率",
    genSpeed: "生成速度",
    estCost: "API 換算価値",
    composition: "コンテキスト内訳",
    topSteps: "消費上位ステップ",
    compactBtn: "今すぐコンテキストを圧縮 (/compact)",
    compactSending: "圧縮を開始中...",
    compactSentTitle: "コンテキスト圧縮を開始",
    compactSentBody: "この会話で /compact を実行しました。",
    compactFailBody: "/compact の開始に失敗しました。もう一度お試しください。",
    ctxLoadingTip: "トークン使用量を読み込み中...",
    cockpitTitle: "アカウント残枠・トークン統計",
    tabAccounts: "アカウントと残枠",
    tabTokens: "トークン履歴 & ROI",
    tabNotif: "ブラウザ通知",
    refresh: "更新",
    refreshing: "更新中...",
    maskEmail: "メールを隠す",
    currentBadge: "使用中",
    switchBtn: "切替",
    switching: "切替中...",
    switchConfirm: (em) => `${em} に切り替えますか？`,
    paceOk: "ペース良好",
    paceFast: "消費速め",
    w5h: "5時間枠",
    wWeek: "週間枠",
    kpiToday: "今日",
    kpi7d: "直近7日",
    kpiMonth: "今月",
    kpiValue: "API 換算価値",
    dailyChart: "日別トークン推移（直近14日）",
    modelRank: "モデル別内訳",
    nextSugLabel: "次の提案",
    editTip: "入力欄に挿入して編集",
    dismissTip: "閉じる",
    notifSecTitle: "ブラウザリアルタイム通知",
    notifEnable: "完了・承認待ち通知",
    notifEnableDesc: "バックグラウンドの会話が完了・承認待ち・エラーになった際に通知します。",
    notifSound: "通知サウンド",
    notifSoundDesc: "状態変化時に控えめな通知音を再生します（LAN HTTP でも動作）。",
    notifSysPerm: "OS デスクトップ通知権限",
    notifGrantBtn: "許可する",
    notifTestBtn: "テスト送信",
    notifGranted: "許可済み",
    notifDenied: "ブラウザでブロック中",
    notifInsecure: "LAN HTTP モード（通知音・タブ点滅・バナー通知が有効）",
    notifDoneTitle: "タスク完了",
    notifActionTitle: "承認・入力待ち",
    notifErrorTitle: "エラー発生",
    notifClickView: "会話を開く",
    notifTestBody: "ブラウザ通知・サウンド・バナーは正常に動作しています。",
    copiedToast: "クリップボードにコピーしました",
    filePreviewTitle: "オンラインプレビュー上限サイズ",
    filePreviewDesc: "上限を超えるファイルはブラウザ負荷防止のためプレビューを禁止し、直接ダウンロードのみ許可します。",
    fileDownloadTitle: "単一ファイルの最大ダウンロード上限",
    fileDownloadDesc: "ゲートウェイからメモリを介さず直接ストリーミング転送します。",
    fileUnlimited: "無制限",
    previewBlockedMsg: (sizeMB, capMB) => `ファイルサイズ（${sizeMB} MB）がプレビュー上限（${capMB} MB）を超えているためプレビューできません。下のボタンから直接ダウンロードしてください。`,
    downloadBlockedMsg: (sizeMB, capMB) => `ファイル（${sizeMB} MB）がダウンロード上限（${capMB} MB）を超えています。設定の「一般」で変更できます。`,
    directDownloadBtn: (sizeMB) => sizeMB > 0 ? `直接ダウンロード (${sizeMB} MB)` : "直接ダウンロード"
  } : IS_ZH_HANT ? {
    turnFmt: (cur, tot) => `第 ${cur}/${tot} 輪`,
    turnTip: (cur, tot) => `第 ${cur}/${tot} 輪 · 點擊展開對話大綱`,
    outlineTitle: "對話大綱",
    filterPh: "搜尋提問或章節...",
    jumpTop: "頂部",
    jumpBottom: "底部",
    prevTurn: "上一輪提問",
    nextTurn: "下一輪 / 直達底部",
    toolsUnit: (n) => `${n} 次工具`,
    noTurns: "暫無對話輪次",
    ctxTitle: "上下文視窗與 Token 明細",
    ctxUsed: "上下文視窗佔用",
    ctxCompacted: (n) => `已壓縮${n > 1 ? " x" + n : ""}`,
    turnIn: "本輪輸入",
    turnOut: "本輪輸出",
    turnCache: "快取讀取",
    turnThink: "思考消耗",
    sessTotal: "會話累計",
    sessSplitTitle: "累計消耗分項明細",
    sessMainLabel: (steps) => steps > 0 ? `主對話（${steps} 步）` : "主對話",
    sessSubLabel: (n, steps) => steps > 0 ? `子智慧體 ×${n}（${steps} 步）` : `子智慧體 ×${n}`,
    cacheHit: "快取命中率",
    genSpeed: "生成速度",
    estCost: "折算 API 價值",
    composition: "上下文構成",
    topSteps: "高消耗步驟 Top 3",
    compactBtn: "立即壓縮上下文 (/compact)",
    compactSending: "正在發起壓縮...",
    compactSentTitle: "已發起上下文壓縮",
    compactSentBody: "正在對目前對話執行 /compact 壓縮。",
    compactFailBody: "發起壓縮失敗，請稍後重試。",
    ctxLoadingTip: "正在載入上下文與 Token 用量...",
    cockpitTitle: "多帳號額度與 Token 統計",
    tabAccounts: "多帳號配額與切號",
    tabTokens: "Token 歷史與價值",
    tabNotif: "瀏覽器通知",
    refresh: "重新整理",
    refreshing: "整理中...",
    maskEmail: "隱藏信箱",
    currentBadge: "目前生效",
    switchBtn: "切換帳號",
    switching: "切換中...",
    switchConfirm: (em) => `確定將目前生效帳號切換為 ${em} 嗎？`,
    paceOk: "進度健康",
    paceFast: "消耗偏快",
    w5h: "5小時",
    wWeek: "每週",
    kpiToday: "今日消耗",
    kpi7d: "近 7 日",
    kpiMonth: "本月累計",
    kpiValue: "折算 API 價值",
    dailyChart: "近 14 日 Token 消耗趨勢",
    modelRank: "模型消耗分佈",
    nextSugLabel: "後續建議",
    editTip: "填入輸入框編輯",
    dismissTip: "收起建議",
    notifSecTitle: "瀏覽器即時提醒",
    notifEnable: "任務完成與待審批提醒",
    notifEnableDesc: "當背景對話執行完成、等待確認審批或發生錯誤時即時提醒。",
    notifSound: "狀態提示音",
    notifSoundDesc: "狀態切換時播放輕柔提示音（區網 HTTP 環境下同樣生效）。",
    notifSysPerm: "系統桌面通知權限",
    notifGrantBtn: "授權通知",
    notifTestBtn: "測試提醒",
    notifGranted: "已授權",
    notifDenied: "瀏覽器已封鎖",
    notifInsecure: "區網 HTTP 模式（已自動啟用提示音、標籤頁閃爍與頁內橫幅）",
    notifDoneTitle: "任務已完成",
    notifActionTitle: "等待審批或輸入",
    notifErrorTitle: "任務執行出錯",
    notifClickView: "點擊切換至該對話",
    notifTestBody: "提示音、標籤頁狀態與頁內通知橫幅運作正常。",
    copiedToast: "已複製到剪貼簿",
    filePreviewTitle: "線上預覽大小上限",
    filePreviewDesc: "超過該大小的檔案將禁止線上預覽以避免頁面卡頓，僅允許流式下載。",
    fileDownloadTitle: "單一檔案最大下載上限",
    fileDownloadDesc: "透過閘道磁碟流式直傳，不佔用瀏覽器記憶體。",
    fileUnlimited: "不限制",
    previewBlockedMsg: (sizeMB, capMB) => `檔案大小（${sizeMB} MB）超過目前線上預覽上限（${capMB} MB），已禁止預覽，請點擊下方按鈕直接下載。`,
    downloadBlockedMsg: (sizeMB, capMB) => `檔案（${sizeMB} MB）超過目前設定的最大下載上限（${capMB} MB），可在「設定 -> 通用」中調高。`,
    directDownloadBtn: (sizeMB) => sizeMB > 0 ? `直接下載原檔案 (${sizeMB} MB)` : "直接下載原檔案"
  } : {
    turnFmt: (cur, tot) => `第 ${cur}/${tot} 轮`,
    turnTip: (cur, tot) => `第 ${cur}/${tot} 轮 · 点击展开对话大纲`,
    outlineTitle: "对话大纲",
    filterPh: "搜索提问或章节...",
    jumpTop: "顶部",
    jumpBottom: "底部",
    prevTurn: "上一轮提问",
    nextTurn: "下一轮提问 / 直达底部",
    toolsUnit: (n) => `${n} 次工具`,
    noTurns: "暂无对话轮次",
    ctxTitle: "上下文窗口与 Token 明细",
    ctxUsed: "上下文窗口占用",
    ctxCompacted: (n) => `已压缩${n > 1 ? " x" + n : ""}`,
    turnIn: "本轮输入",
    turnOut: "本轮输出",
    turnCache: "缓存读取",
    turnThink: "思考消耗",
    sessTotal: "会话累计",
    sessSplitTitle: "累计消耗分项明细",
    sessMainLabel: (steps) => steps > 0 ? `主对话（${steps} 步）` : "主对话",
    sessSubLabel: (n, steps) => steps > 0 ? `子智能体 ×${n}（${steps} 步）` : `子智能体 ×${n}`,
    cacheHit: "缓存命中率",
    genSpeed: "生成速度",
    estCost: "折算 API 价值",
    composition: "上下文构成",
    topSteps: "高消耗步骤 Top 3",
    compactBtn: "立即压缩上下文 (/compact)",
    compactSending: "正在发起压缩...",
    compactSentTitle: "已发起上下文压缩",
    compactSentBody: "正在对当前对话执行 /compact 压缩。",
    compactFailBody: "发起压缩失败，请稍后重试。",
    ctxLoadingTip: "正在加载上下文与 Token 用量...",
    cockpitTitle: "多账号配额与 Token 统计",
    tabAccounts: "多账号配额与切号",
    tabTokens: "Token 历史与价值",
    tabNotif: "浏览器通知",
    refresh: "刷新",
    refreshing: "刷新中...",
    maskEmail: "隐藏邮箱",
    currentBadge: "当前生效",
    switchBtn: "切换账号",
    switching: "切换中...",
    switchConfirm: (em) => `确定将当前 Antigravity 账号切换为 ${em} 吗？`,
    paceOk: "节奏健康",
    paceFast: "消耗偏快",
    w5h: "5小时",
    wWeek: "每周",
    kpiToday: "今日消耗",
    kpi7d: "近 7 日",
    kpiMonth: "本月累计",
    kpiValue: "折算 API 价值",
    dailyChart: "近 14 日每日 Token 趋势",
    modelRank: "各模型消耗明细",
    nextSugLabel: "建议下一步",
    editTip: "填入输入框微调",
    dismissTip: "收起本轮建议",
    notifSecTitle: "浏览器实时提醒",
    notifEnable: "任务完成与待审批提醒",
    notifEnableDesc: "当后台会话执行完成、等待审批确认或运行出错时自动发出提醒。",
    notifSound: "播放状态提示音",
    notifSoundDesc: "状态变更时播放轻柔提示音（局域网 HTTP 访问下同样生效）。",
    notifSysPerm: "系统桌面通知权限",
    notifGrantBtn: "授权通知",
    notifTestBtn: "测试提醒",
    notifGranted: "已开启系统通知",
    notifDenied: "浏览器已拦截权限",
    notifInsecure: "局域网 HTTP 模式（已自动启用提示音、标签闪烁与页内提醒卡片）",
    notifDoneTitle: "任务已完成",
    notifActionTitle: "等待审批确认",
    notifErrorTitle: "任务运行出错",
    notifClickView: "点击切换至该对话",
    notifTestBody: "提示音、标签页提醒与页内通知卡片均工作正常。",
    copiedToast: "已复制到剪贴板",
    filePreviewTitle: "文件在线预览大小上限",
    filePreviewDesc: "超过该大小的文件将禁止在线预览以保护浏览器内存，仅允许流式下载。",
    fileDownloadTitle: "单文件最大下载上限",
    fileDownloadDesc: "通过网关磁盘流式直传，不占用浏览器 JS 内存。",
    fileUnlimited: "不限制",
    previewBlockedMsg: (sizeMB, capMB) => `文件大小（${sizeMB} MB）超过当前在线预览上限（${capMB} MB），已禁止在线预览，请点击下方按钮直接下载。`,
    downloadBlockedMsg: (sizeMB, capMB) => `文件（${sizeMB} MB）超过当前设置的最大下载上限（${capMB} MB），可在「设置 -> 通用」中调高或设为不限制。`,
    directDownloadBtn: (sizeMB) => sizeMB > 0 ? `直接下载原文件 (${sizeMB} MB)` : "直接下载原文件"
  };

  // ---- Sandboxed HTML Artifact / Embed Iframe Clipboard Bridge ----
  // Electron grants `clipboard-sanitized-write` to opaque-origin `sandbox="allow-scripts"` iframes,
  // whereas standard browsers block `navigator.clipboard.writeText` without `allow="clipboard-write"`
  // and omit `navigator.clipboard` altogether on non-HTTPS LAN origins.

  const IFRAME_CLIPBOARD_BRIDGE_BODY = `(function(){
    if (window.__MGY_IFRAME_CLIPBOARD_BRIDGE__) return;
    window.__MGY_IFRAME_CLIPBOARD_BRIDGE__ = true;
    var seq = 0;
    var pending = Object.create(null);
    window.addEventListener("message", function(e) {
      if (!e || e.source !== window.parent || !e.data || e.data.type !== "mgy:clipboard-write:ack") return;
      var entry = pending[e.data.id];
      if (!entry) return;
      delete pending[e.data.id];
      clearTimeout(entry.timer);
      if (e.data.ok !== false) entry.resolve();
      else entry.reject(new Error(e.data.error || "Clipboard write failed"));
    });
    function execCopySync(text) {
      try {
        var host = document.body || document.documentElement;
        if (!host) return false;
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.setAttribute("aria-hidden", "true");
        ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;";
        var prev = document.activeElement;
        host.appendChild(ta);
        try { ta.focus({ preventScroll: true }); } catch (_) { try { ta.focus(); } catch (__) {} }
        ta.select();
        try { ta.setSelectionRange(0, text.length); } catch (_) {}
        var ok = false;
        try { ok = !!document.execCommand("copy"); } catch (_) {}
        ta.remove();
        if (prev && prev !== ta && typeof prev.focus === "function") {
          try { prev.focus({ preventScroll: true }); } catch (_) {}
        }
        return ok;
      } catch (_) {
        return false;
      }
    }
    var nav = window.navigator;
    if (!nav) return;
    var origClipboard = null;
    try { origClipboard = nav.clipboard || null; } catch (_) {}
    var origWriteText = origClipboard && typeof origClipboard.writeText === "function"
      ? origClipboard.writeText.bind(origClipboard)
      : null;
    function bridgeWriteText(rawText) {
      var text = String(rawText == null ? "" : rawText);
      var syncOk = execCopySync(text);
      var nativePromise = null;
      if (origWriteText) {
        try { nativePromise = origWriteText(text); } catch (_) { nativePromise = null; }
      }
      function postToHost(alreadyCopied) {
        if (!window.parent || window.parent === window || typeof window.parent.postMessage !== "function") {
          return alreadyCopied ? Promise.resolve() : Promise.reject(new Error("Clipboard unavailable"));
        }
        return new Promise(function(resolve, reject) {
          var id = "mgy_cb_" + (++seq) + "_" + Date.now();
          var timer = setTimeout(function() {
            if (!pending[id]) return;
            delete pending[id];
            resolve();
          }, 300);
          pending[id] = { resolve: resolve, reject: reject, timer: timer };
          try {
            window.parent.postMessage({
              type: "mgy:clipboard-write",
              id: id,
              text: text,
              syncCopied: !!alreadyCopied
            }, "*");
          } catch (err) {
            delete pending[id];
            clearTimeout(timer);
            if (alreadyCopied) resolve();
            else reject(err);
          }
        });
      }
      if (nativePromise && typeof nativePromise.then === "function") {
        return nativePromise.then(
          function() {
            try {
              if (window.parent && window.parent !== window) {
                window.parent.postMessage({
                  type: "mgy:clipboard-write",
                  id: "mgy_cb_native_" + (++seq),
                  text: text,
                  syncCopied: true
                }, "*");
              }
            } catch (_) {}
          },
          function() { return postToHost(syncOk); }
        );
      }
      return postToHost(syncOk);
    }
    function fallbackWriteItems(items, fallbackErr) {
      if (Array.isArray(items) && items.length > 0 && items[0] && typeof items[0].getType === "function") {
        return items[0].getType("text/plain")
          .then(function(blob) { return blob.text(); })
          .then(function(txt) { return bridgeWriteText(txt); });
      }
      return Promise.reject(fallbackErr);
    }
    function bridgeWrite(items) {
      if (origClipboard && typeof origClipboard.write === "function") {
        try {
          return origClipboard.write(items).catch(function(err) { return fallbackWriteItems(items, err); });
        } catch (_) {}
      }
      return fallbackWriteItems(items, new Error("ClipboardItem write unavailable"));
    }
    try {
      if (origClipboard) {
        try {
          Object.defineProperty(origClipboard, "writeText", { configurable: true, writable: true, value: bridgeWriteText });
          return;
        } catch (_) {}
        if (typeof Clipboard !== "undefined" && Clipboard.prototype) {
          try {
            Object.defineProperty(Clipboard.prototype, "writeText", { configurable: true, writable: true, value: bridgeWriteText });
            return;
          } catch (_) {}
        }
      }
      var shim = { writeText: bridgeWriteText, write: bridgeWrite };
      try {
        Object.defineProperty(nav, "clipboard", { configurable: true, get: function() { return shim; } });
        return;
      } catch (_) {}
      if (typeof Navigator !== "undefined" && Navigator.prototype) {
        Object.defineProperty(Navigator.prototype, "clipboard", { configurable: true, get: function() { return shim; } });
      }
    } catch (_) {}
  })();`;

  function injectClipboardBridgeIntoSrcdoc(rawHtml) {
    if (typeof rawHtml !== "string" || !rawHtml) return rawHtml;
    if (rawHtml.includes('id="mgy-iframe-clipboard-bridge"')) return rawHtml;

    let nonceAttr = "";
    const cspMatch = rawHtml.match(/<meta\b[^>]*http-equiv\s*=\s*(["']?)Content-Security-Policy\1[^>]*>/i);
    if (cspMatch) {
      const tag = cspMatch[0];
      const contentMatch = tag.match(/\bcontent\s*=\s*(["'])([\s\S]*?)\1/i);
      if (contentMatch) {
        const policy = contentMatch[2];
        const scriptSrcMatch = policy.match(/(?:^|;)\s*script-src\s+([^;]+)/i);
        if (scriptSrcMatch) {
          const dir = scriptSrcMatch[1];
          if (/\b'none'/i.test(dir)) return rawHtml;
          if (!/'unsafe-inline'/i.test(dir)) {
            const nonceMatch = dir.match(/'nonce-([^']+)'/i);
            if (!nonceMatch) return rawHtml;
            nonceAttr = ` nonce="${nonceMatch[1]}"`;
          }
        } else if (/(?:^|;)\s*default-src\s+[^;]*'none'/i.test(policy)) {
          return rawHtml;
        }
      }
    }

    const scriptTag = `<script id="mgy-iframe-clipboard-bridge"${nonceAttr}>${IFRAME_CLIPBOARD_BRIDGE_BODY}\x3c/script>`;
    if (cspMatch && typeof cspMatch.index === "number") {
      const insertPos = cspMatch.index + cspMatch[0].length;
      return rawHtml.slice(0, insertPos) + scriptTag + rawHtml.slice(insertPos);
    }
    if (/<head\b[^>]*>(?:\s*<meta\s+[^>]*charset[^>]*>)?/i.test(rawHtml)) {
      return rawHtml.replace(/<head\b[^>]*>(?:\s*<meta\s+[^>]*charset[^>]*>)?/i, (m) => m + scriptTag);
    }
    if (/<html\b[^>]*>/i.test(rawHtml)) {
      return rawHtml.replace(/<html\b[^>]*>/i, (m) => m + scriptTag);
    }
    return scriptTag + rawHtml;
  }

  function execParentCopyFallback(text, restoreEl) {
    try {
      const host = document.body || document.documentElement;
      if (!host) return false;
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.setAttribute("aria-hidden", "true");
      ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;";
      host.appendChild(ta);
      try { ta.focus({ preventScroll: true }); } catch (_) { try { ta.focus(); } catch (__) {} }
      ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (_) {}
      let ok = false;
      try { ok = !!document.execCommand("copy"); } catch (_) {}
      ta.remove();
      if (restoreEl && typeof restoreEl.focus === "function") {
        try { restoreEl.focus({ preventScroll: true }); } catch (_) {}
      }
      return ok;
    } catch (_) {
      return false;
    }
  }

  function findMountedSourceIframe(sourceWin) {
    if (!sourceWin) return null;
    const frames = document.querySelectorAll("iframe");
    for (let i = 0; i < frames.length; i++) {
      if (frames[i].isConnected && frames[i].contentWindow === sourceWin) {
        return frames[i];
      }
    }
    return null;
  }

  function showCompactCopyToast() {
    if (!document.body) return;
    ensureStyles();
    let stack = document.getElementById("mgy-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "mgy-toast-stack";
      stack.setAttribute("data-mgy-ai-ui", "1");
      document.body.appendChild(stack);
    }
    stack.querySelectorAll('[data-mgy-copy-toast="1"]').forEach((el) => el.remove());
    const item = document.createElement("div");
    item.className = "mgy-notif-toast";
    item.setAttribute("data-mgy-copy-toast", "1");
    item.style.padding = "8px 12px";
    item.innerHTML = `
      <span style="display:inline-flex;align-items:center;color:var(--success, #7aae66);flex:0 0 auto;">${ICONS.checkCircle}</span>
      <div style="font-weight:500;font-size:12.5px;">${esc(T.copiedToast)}</div>
    `;
    item.addEventListener("click", () => item.remove());
    stack.appendChild(item);
    setTimeout(() => { if (item.isConnected) item.remove(); }, 2000);
  }

  function installSandboxedIframeClipboardBridge() {
    const prevSetAttribute = Element.prototype.setAttribute;
    function ensureAllowClipboardWrite(iframe) {
      if (!iframe || iframe.tagName !== "IFRAME") return;
      const cur = iframe.getAttribute("allow") || "";
      if (/\bclipboard-write\b/i.test(cur)) return;
      const next = cur.trim() ? `${cur.trim().replace(/;\s*$/, "")}; clipboard-write` : "clipboard-write";
      prevSetAttribute.call(iframe, "allow", next);
    }

    if (typeof HTMLIFrameElement !== "undefined" && HTMLIFrameElement.prototype) {
      const desc = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "srcdoc");
      if (desc && typeof desc.set === "function" && desc.configurable) {
        Object.defineProperty(HTMLIFrameElement.prototype, "srcdoc", {
          configurable: true,
          enumerable: desc.enumerable,
          get: desc.get,
          set: function(val) {
            try {
              ensureAllowClipboardWrite(this);
              if (val != null) {
                const str = typeof val === "string" ? val : String(val);
                return desc.set.call(this, injectClipboardBridgeIntoSrcdoc(str));
              }
            } catch (_) {}
            return desc.set.call(this, val);
          }
        });
      }
    }

    Element.prototype.setAttribute = function(name, val) {
      if (this && this.tagName === "IFRAME" && typeof name === "string") {
        const lower = name.toLowerCase();
        if (lower === "srcdoc") {
          ensureAllowClipboardWrite(this);
          val = injectClipboardBridgeIntoSrcdoc(String(val == null ? "" : val));
        } else if (lower === "sandbox" && String(val || "").includes("allow-scripts")) {
          ensureAllowClipboardWrite(this);
        }
      }
      return prevSetAttribute.call(this, name, val);
    };

    const copyWriteTimestamps = [];
    window.addEventListener("message", async (e) => {
      if (!e || !e.data || typeof e.data !== "object" || e.data.type !== "mgy:clipboard-write") return;
      const sourceFrame = findMountedSourceIframe(e.source);
      if (!sourceFrame) return;
      e.stopImmediatePropagation();

      const text = typeof e.data.text === "string" ? e.data.text : "";
      const reqId = e.data.id;
      const reply = (ok, error) => {
        try {
          sourceFrame.contentWindow?.postMessage({
            type: "mgy:clipboard-write:ack",
            id: reqId,
            ok: !!ok,
            error: error || undefined
          }, "*");
        } catch (_) {}
      };

      if (!text || text.length > 1048576) {
        reply(false, "Invalid clipboard payload");
        return;
      }

      const now = Date.now();
      while (copyWriteTimestamps.length > 0 && now - copyWriteTimestamps[0] > 2000) {
        copyWriteTimestamps.shift();
      }
      if (copyWriteTimestamps.length >= 8) {
        reply(false, "Rate limited");
        return;
      }
      copyWriteTimestamps.push(now);

      let copied = !!e.data.syncCopied;
      if (window.isSecureContext && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (_) {}
      }
      if (!copied) {
        copied = execParentCopyFallback(text, sourceFrame);
      }

      reply(copied, copied ? undefined : "Clipboard write blocked");
      if (copied) {
        showCompactCopyToast();
      }
    }, true);
  }

  installSandboxedIframeClipboardBridge();

  // ---- Shared Utilities ----

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtTok(n) {
    const v = Number(n || 0);
    if (!Number.isFinite(v) || v <= 0) return "0";
    if (v >= 1e9) return (v / 1e9).toFixed(2) + "B";
    if (v >= 1e6) return (v / 1e6).toFixed(2) + "M";
    if (v >= 1e3) return (v / 1e3).toFixed(v >= 1e5 ? 0 : 1) + "K";
    return String(Math.round(v));
  }

  function fmtNum(n) {
    return Number(n || 0).toLocaleString();
  }

  function serverNow() {
    return window.__mgyServerNow ? window.__mgyServerNow() : Date.now();
  }

  function fmtCountdown(iso) {
    if (!iso) return "";
    const ts = Date.parse(iso);
    if (!Number.isFinite(ts)) return "";
    const diff = Math.max(0, Math.floor((ts - serverNow()) / 1000));
    if (diff < 60) return "";
    const d = Math.floor(diff / 86400);
    const h = Math.floor((diff % 86400) / 3600);
    const m = Math.floor((diff % 3600) / 60);
    if (IS_EN) return d > 0 ? `${d}d ${h}h` : (h > 0 ? `${h}h ${m}m` : `${m}m`);
    if (IS_JA) return d > 0 ? `${d}日${h}時間` : (h > 0 ? `${h}時間${m}分` : `${m}分`);
    const uH = IS_ZH_HANT ? "時" : "时";
    return d > 0 ? `${d}天${h}${uH}` : (h > 0 ? `${h}${uH}${m}分` : `${m}分`);
  }

  function getActiveCascadeId() {
    const m = location.pathname.match(/\/c\/([0-9a-fA-F-]{8,})/);
    return m ? m[1] : "";
  }

  function maskEmailAddr(email, masked) {
    const s = String(email || "");
    if (!masked || !s.includes("@")) return s;
    const [u, dom] = s.split("@");
    const head = u.slice(0, Math.min(2, u.length));
    const tail = u.length > 3 ? u.slice(-1) : "";
    return `${head}***${tail}@${dom}`;
  }

  function pctColor(pct, invertForUsage) {
    if (invertForUsage) {
      if (pct >= 85) return "var(--error, #de5555)";
      if (pct >= 62) return "var(--warning, #e8975f)";
      return "var(--success, #7aae66)";
    }
    if (pct <= 15) return "var(--error, #de5555)";
    if (pct < 40) return "var(--warning, #e8975f)";
    return "var(--success, #7aae66)";
  }

  function contextRingSvg(pct, color) {
    const r = 5.5;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, Number(pct || 0)));
    const dash = (clamped / 100) * c;
    return `<svg width="13" height="13" viewBox="0 0 16 16" style="flex:0 0 auto;transform:rotate(-90deg);"><circle cx="8" cy="8" r="${r}" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="2"/><circle cx="8" cy="8" r="${r}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${c.toFixed(2)}"/></svg>`;
  }

  // ---- Native Design-Token Styles (100% bound to Antigravity CSS variables) ----

  function ensureStyles() {
    if (document.getElementById("mgy-power-tools-css")) return;
    const st = document.createElement("style");
    st.id = "mgy-power-tools-css";
    st.textContent = `
      /* Titlebar inline turn controls — matches native HeaderButtonIcon (DY) */
      #mgy-titlebar-turn-group {
        display: none;
        align-items: center;
        gap: 1px;
        height: 28px;
        margin-right: 2px;
        -webkit-app-region: no-drag;
        user-select: none;
      }
      .mgy-tb-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        height: 28px;
        padding: 0 7px;
        border-radius: 8px;
        border: none;
        background: transparent;
        color: var(--secondary-foreground, #9d9d9d);
        font-size: 12px;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 120ms ease, color 120ms ease, opacity 120ms ease;
      }
      .mgy-tb-btn.icon-only {
        width: 26px;
        padding: 0;
      }
      .mgy-tb-btn:hover:not(:disabled),
      .mgy-tb-btn.active {
        background: var(--secondary, #272727);
        color: var(--foreground, #cccccc);
      }
      .mgy-tb-btn:disabled {
        opacity: 0.32;
        cursor: default;
      }
      .mgy-tb-sep {
        width: 1px;
        height: 14px;
        background: var(--border, #262626);
        margin: 0 3px;
        flex: 0 0 auto;
      }

      /* Composer footer context indicator — matches native agy-composer-footer controls with zero layout shift */
      @keyframes mgyCtxPulse {
        0%, 100% { opacity: 0.34; }
        50% { opacity: 0.72; }
      }
      #mgy-composer-ctx-btn {
        display: none;
        align-items: center;
        justify-content: center;
        gap: 5px;
        min-width: 82px;
        height: 26px;
        padding: 0 7px;
        margin-right: 2px;
        border-radius: 6px;
        border: none;
        background: transparent;
        color: var(--secondary-foreground, #9d9d9d);
        font-size: 11.5px;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        cursor: pointer;
        white-space: nowrap;
        user-select: none;
        transition: background-color 120ms ease, color 120ms ease;
      }
      #mgy-composer-ctx-btn.mgy-ctx-loading {
        cursor: default;
        pointer-events: none;
      }
      .mgy-ctx-skel-ring {
        width: 12px;
        height: 12px;
        border-radius: 999px;
        border: 1.75px solid var(--muted-foreground, #5a5a5a);
        flex: 0 0 auto;
        animation: mgyCtxPulse 1.35s ease-in-out infinite;
      }
      .mgy-ctx-skel-bar {
        width: 48px;
        height: 9px;
        border-radius: 4px;
        background: var(--secondary, #2c2c2c);
        flex: 0 0 auto;
        animation: mgyCtxPulse 1.35s ease-in-out infinite;
      }
      #mgy-composer-ctx-btn:hover,
      #mgy-composer-ctx-btn.active {
        background: var(--secondary, #272727);
        color: var(--foreground, #cccccc);
      }

      /* Floating popovers (Outline & Context Details) — matches native bg-card popovers */
      .mgy-native-popover {
        position: fixed;
        z-index: 8100;
        background: var(--card, #191919);
        color: var(--foreground, #cccccc);
        border: 1px solid var(--card-border, #262626);
        border-radius: 12px;
        box-shadow: var(--glass-shadow, 0 18px 44px -10px rgba(0,0,0,0.58), 0 2px 8px -2px rgba(0,0,0,0.36));
        display: none;
        flex-direction: column;
        overflow: hidden;
      }
      #mgy-outline-popover {
        width: 324px;
        max-width: calc(100vw - 24px);
        max-height: min(560px, calc(100vh - 64px));
      }
      #mgy-ctx-popover {
        width: 332px;
        max-width: calc(100vw - 24px);
        padding: 12px 13px;
        gap: 10px;
        font-size: 12px;
      }
      .mgy-turn-item {
        padding: 7px 10px;
        border-radius: 8px;
        cursor: pointer;
        border: 1px solid transparent;
        display: flex;
        flex-direction: column;
        gap: 3px;
        transition: background-color 100ms ease, border-color 100ms ease;
      }
      .mgy-turn-item:hover {
        background: var(--secondary, #272727);
      }
      .mgy-turn-item.active {
        background: var(--secondary, #272727);
        border-color: var(--card-border, #333333);
      }
      .mgy-ghost-sm {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 24px;
        padding: 0 7px;
        border-radius: 6px;
        border: 1px solid var(--border, #262626);
        background: transparent;
        color: var(--secondary-foreground, #9d9d9d);
        font-size: 11px;
        cursor: pointer;
        transition: background-color 100ms ease, color 100ms ease;
      }
      .mgy-ghost-sm:hover:not(:disabled) {
        background: var(--secondary, #272727);
        color: var(--foreground, #cccccc);
      }

      /* Next-prompt suggestion strip — subtle native card chips above input card */
      #mgy-next-prompt-bar {
        width: 100%;
        display: none;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
        padding: 0 2px 6px 2px;
        user-select: none;
      }
      .mgy-sug-chip {
        display: inline-flex;
        align-items: center;
        max-width: 100%;
        height: 26px;
        border-radius: 8px;
        border: 1px solid var(--card-border, #242424);
        background: var(--card, #191919);
        color: var(--secondary-foreground, #9d9d9d);
        font-size: 12px;
        overflow: hidden;
        transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
      }
      .mgy-sug-chip:hover {
        background: var(--secondary, #272727);
        color: var(--foreground, #cccccc);
      }
      .mgy-sug-send {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 100%;
        padding: 0 9px;
        background: transparent;
        border: none;
        color: inherit;
        font-size: 12px;
        cursor: pointer;
        max-width: 310px;
      }
      .mgy-sug-edit {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        padding: 0 7px;
        background: transparent;
        border: none;
        border-left: 1px solid var(--border, #242424);
        color: inherit;
        opacity: 0.65;
        cursor: pointer;
      }
      .mgy-sug-edit:hover {
        opacity: 1;
      }

      /* Cockpit & Token History modal — native bg-card / bg-background styling */
      #mgy-pt-backdrop {
        position: fixed;
        inset: 0;
        z-index: 99992;
        background: rgba(0, 0, 0, 0.56);
        backdrop-filter: blur(3px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      #mgy-pt-modal {
        width: min(800px, 96vw);
        max-height: 86vh;
        background: var(--card, #191919);
        color: var(--foreground, #cccccc);
        border: 1px solid var(--card-border, #262626);
        border-radius: 14px;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: var(--glass-shadow, 0 24px 60px rgba(0,0,0,0.55));
        font-size: 13px;
      }

      /* Native switch toggle for settings rows */
      .mgy-switch {
        position: relative;
        width: 34px;
        height: 19px;
        border-radius: 999px;
        background: var(--secondary, #2b2b2b);
        border: 1px solid var(--border, #333333);
        cursor: pointer;
        flex: 0 0 auto;
        transition: background-color 140ms ease, border-color 140ms ease;
        padding: 0;
      }
      .mgy-switch[aria-checked="true"] {
        background: var(--primary, #007acc);
        border-color: var(--primary, #007acc);
      }
      .mgy-switch-thumb {
        position: absolute;
        top: 2px;
        left: 2px;
        width: 13px;
        height: 13px;
        border-radius: 999px;
        background: #ffffff;
        transition: transform 140ms ease;
      }
      .mgy-switch[aria-checked="true"] .mgy-switch-thumb {
        transform: translateX(15px);
      }

      /* Persistent native toast notifications */
      #mgy-toast-stack {
        position: fixed;
        bottom: 18px;
        right: 18px;
        z-index: 99995;
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: calc(100vh - 72px);
        overflow-y: auto;
        pointer-events: none;
      }
      .mgy-notif-toast {
        position: relative;
        pointer-events: auto;
        cursor: pointer;
        min-width: 276px;
        max-width: 368px;
        padding: 10px 30px 10px 13px;
        border-radius: 10px;
        background: var(--card, #191919);
        color: var(--foreground, #cccccc);
        border: 1px solid var(--card-border, #2a2a2a);
        box-shadow: var(--glass-shadow, 0 14px 36px rgba(0,0,0,0.5));
        display: flex;
        align-items: flex-start;
        gap: 10px;
        font-size: 12.5px;
        transition: border-color 120ms ease, transform 120ms ease;
      }
      .mgy-notif-close {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 22px;
        height: 22px;
        border-radius: 6px;
        border: none;
        background: transparent;
        color: var(--muted-foreground, #7a7a7a);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        padding: 0;
        transition: background-color 120ms ease, color 120ms ease;
      }
      .mgy-notif-close:hover {
        background: var(--secondary, rgba(148,163,184,0.16));
        color: var(--foreground, #ffffff);
      }
      .mgy-notif-toast:hover {
        border-color: var(--primary, #007acc);
        transform: translateY(-1px);
      }
    `;
    document.head.appendChild(st);
  }

  // ---- Lexical Composer & Direct Cascade Message Helpers ----

  function findComposerEditor() {
    const comp =
      document.getElementById("antigravity.agentSidePanelInputBox") ||
      document.querySelector('[data-testid="agent-input-box"]') ||
      document.querySelector('[data-testid="chat-composer"]');
    if (!comp) return null;
    return comp.querySelector('[contenteditable="true"]');
  }

  async function sendCascadeDirectText(cascadeId, text) {
    if (!cascadeId || !text) return false;
    const msgId = (typeof crypto !== "undefined" && crypto.randomUUID)
      ? crypto.randomUUID()
      : ("mgy-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10));
    try {
      const res = await fetch("/exa.language_server_pb.LanguageServerService/SendUserCascadeMessage", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "Connect-Protocol-Version": "1",
          "X-Client-Message-Id": msgId
        },
        body: JSON.stringify({
          cascadeId: cascadeId,
          items: [{ text: text }]
        })
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  function fillComposerText(text, autoSend) {
    const cid = getActiveCascadeId();
    if (autoSend && cid) {
      sendCascadeDirectText(cid, text).then((ok) => {
        if (ok) {
          setTimeout(() => fetchActiveSessionMeta(true), 350);
        }
      });
      return true;
    }
    const editor = findComposerEditor();
    if (!editor) return false;
    editor.focus();
    try {
      const sel = window.getSelection();
      if (sel) {
        const range = document.createRange();
        range.selectNodeContents(editor);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      let ok = false;
      try {
        ok = document.execCommand("insertText", false, text);
      } catch (_) {}
      if (!ok || (editor.textContent || "").trim() !== text.trim()) {
        const dt = new DataTransfer();
        dt.setData("text/plain", text);
        const pasteEv = new ClipboardEvent("paste", {
          clipboardData: dt,
          bubbles: true,
          cancelable: true
        });
        editor.dispatchEvent(pasteEv);
      }
    } catch (_) {}

    if (autoSend) {
      setTimeout(() => {
        const sendBtn =
          document.querySelector('[data-testid="chat-composer-send"]') ||
          document.querySelector('[data-testid="chat-composer-send-wrapper"] button');
        if (sendBtn && !sendBtn.disabled) {
          sendBtn.click();
        }
      }, 90);
    }
    return true;
  }

  // ---- Per-Conversation Live Session Metadata (/gateway/cascade/messages?limit=1) ----

  const sessionState = {
    cascadeId: "",
    loadedForCid: "",
    status: "",
    title: "",
    turnOutline: [],
    chapters: null,
    chaptersForKey: "",
    contextMeter: null,
    suggestedResponses: [],
    dismissedSugKey: "",
    currentTurnIdx: 1,
    totalTurns: 0,
    atTop: true,
    atBottom: true,
    manualNavTurn: 0,
    manualNavUntil: 0,
    ctxPopoverOpen: false,
    outlineOpen: false,
    outlineFilter: "",
    collapsedChapters: new Set(),
    fetching: false,
    lastFetchedAt: 0,
    etag: ""
  };

  async function fetchActiveSessionMeta(force) {
    const cid = getActiveCascadeId();
    if (!cid) {
      if (sessionState.cascadeId) {
        sessionState.cascadeId = "";
        sessionState.loadedForCid = "";
        sessionState.turnOutline = [];
        sessionState.contextMeter = null;
        sessionState.suggestedResponses = [];
        sessionState.outlineOpen = false;
        sessionState.ctxPopoverOpen = false;
        syncConversationWidgets();
      }
      return;
    }
    const switched = cid !== sessionState.cascadeId;
    if (switched) {
      sessionState.cascadeId = cid;
      sessionState.loadedForCid = "";
      sessionState.turnOutline = [];
      sessionState.chapters = null;
      sessionState.chaptersForKey = "";
      sessionState.contextMeter = null;
      sessionState.suggestedResponses = [];
      sessionState.ctxPopoverOpen = false;
      sessionState.outlineOpen = false;
      sessionState.etag = "";
      updateVisibleTurnFromDOM();
      syncConversationWidgets();
    }
    if (sessionState.fetching) return;
    if (!force && !switched && Date.now() - sessionState.lastFetchedAt < 3500) return;

    sessionState.fetching = true;
    try {
      const headers = {};
      if (!force && sessionState.etag) headers["If-None-Match"] = sessionState.etag;
      const res = await fetch(`/gateway/cascade/messages?cascadeId=${encodeURIComponent(cid)}&limit=1`, {
        credentials: "same-origin",
        headers: headers
      });
      if (res.status === 304) {
        sessionState.loadedForCid = cid;
        sessionState.lastFetchedAt = Date.now();
        renderComposerContextButton();
        return;
      }
      if (!res.ok) {
        if (getActiveCascadeId() === cid) {
          sessionState.loadedForCid = cid;
          renderComposerContextButton();
        }
        return;
      }
      const et = res.headers.get("ETag") || "";
      const data = await res.json();
      if (getActiveCascadeId() !== cid) return;
      sessionState.loadedForCid = cid;
      sessionState.etag = et;
      sessionState.lastFetchedAt = Date.now();
      sessionState.status = data.status || "";
      sessionState.title = data.title || "";
      sessionState.turnOutline = Array.isArray(data.turnOutline) ? data.turnOutline : [];
      sessionState.contextMeter = data.contextMeter || null;
      sessionState.suggestedResponses = Array.isArray(data.suggestedResponses) ? data.suggestedResponses : [];
      updateVisibleTurnFromDOM();
      syncConversationWidgets();
      if (sessionState.outlineOpen) {
        maybeFetchChapters();
        renderOutlinePopover();
      }
      if (sessionState.ctxPopoverOpen) {
        renderContextPopover();
      }
    } catch (_) {
    } finally {
      sessionState.fetching = false;
    }
  }

  async function maybeFetchChapters() {
    const cid = sessionState.cascadeId;
    const turns = sessionState.turnOutline;
    if (!cid || turns.length < 3) return;
    const key = cid + ":" + turns.length;
    if (sessionState.chaptersForKey === key) return;
    sessionState.chaptersForKey = key;

    const chunkSize = turns.length <= 8 ? 3 : 5;
    const ranges = [];
    for (let i = 0; i < turns.length; i += chunkSize) {
      const slice = turns.slice(i, i + chunkSize);
      const sIdx = slice[0].startStepIndex != null ? slice[0].startStepIndex : 0;
      const last = slice[slice.length - 1];
      const eIdx = last.endStepIndex != null ? last.endStepIndex : (sIdx + 10);
      ranges.push({ startStepIndex: sIdx, endStepIndex: eIdx });
    }
    try {
      const res = await fetch("/gateway/cascade/chapters", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cascadeId: cid, ranges: ranges })
      });
      if (!res.ok) return;
      const data = await res.json();
      if (sessionState.cascadeId !== cid) return;
      if (data && Array.isArray(data.chapters) && data.chapters.length) {
        sessionState.chapters = data.chapters;
        if (sessionState.outlineOpen) renderOutlinePopover();
      }
    } catch (_) {}
  }

  // ---- Chat Viewport & Turn Scroll Tracking ----

  function findChatOverlayHost() {
    return document.querySelector("[data-autoscroll-overlay-host]");
  }

  function findChatScrollViewport(host) {
    const h = host || findChatOverlayHost();
    if (!h) return null;
    const byTestId = h.querySelector('[data-testid="autoscroll-viewport"]');
    if (byTestId) return byTestId;
    const stepList = h.querySelector("[data-step-list]");
    let el = stepList ? stepList.parentElement : null;
    while (el && el !== h) {
      const oy = getComputedStyle(el).overflowY;
      if (oy === "auto" || oy === "scroll" || el.scrollHeight > el.clientHeight + 20) {
        return el;
      }
      el = el.parentElement;
    }
    return null;
  }

  function parseStepIndex(el) {
    if (!el) return -1;
    const raw = el.getAttribute("data-step-index");
    if (raw === null || raw === "") return -1;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? n : -1;
  }

  function resolveElementStepIndex(el) {
    const direct = parseStepIndex(el);
    if (direct >= 0) return direct;
    if (!el) return -1;
    const anc = el.closest ? el.closest("[data-step-index]") : null;
    const ancIdx = parseStepIndex(anc);
    if (ancIdx >= 0) return ancIdx;
    const desc = el.querySelector ? el.querySelector("[data-step-index]") : null;
    return parseStepIndex(desc);
  }

  function getDomUserMessages(host) {
    const h = host || findChatOverlayHost() || document;
    const all = h.querySelectorAll('[data-testid="user-message"]');
    const out = [];
    for (let i = 0; i < all.length; i++) {
      const el = all[i];
      // Skip inner [data-bubble-side="user"] bubble nested inside an outer [data-testid="user-message"] wrapper
      if (el.parentElement && el.parentElement.closest('[data-testid="user-message"]')) continue;
      out.push(el);
    }
    return out;
  }

  function mapStepToTurn(stepIdx, outline) {
    let best = outline[0].turnIndex || 1;
    for (let i = 0; i < outline.length; i++) {
      const s = outline[i].startStepIndex;
      const e = outline[i].endStepIndex;
      const tIdx = outline[i].turnIndex || (i + 1);
      if (s != null && stepIdx >= s) {
        best = tIdx;
        if (e != null && stepIdx <= e) {
          return tIdx;
        }
      }
    }
    return best;
  }

  function updateVisibleTurnFromDOM() {
    const host = findChatOverlayHost();
    if (!host) return;
    const vp = findChatScrollViewport(host);
    const domMsgs = getDomUserMessages(host);
    const outline = sessionState.turnOutline;
    const total = Math.max(outline.length, domMsgs.length);
    sessionState.totalTurns = total;

    if (vp) {
      sessionState.atTop = vp.scrollTop <= 20;
      sessionState.atBottom = (vp.scrollHeight - vp.scrollTop - vp.clientHeight) <= 36;
    }

    if (!total) {
      sessionState.currentTurnIdx = 0;
      return;
    }

    // Hold explicit user turn-jump target briefly while smooth scroll settles
    if (sessionState.manualNavTurn > 0 && Date.now() < sessionState.manualNavUntil) {
      sessionState.currentTurnIdx = Math.max(1, Math.min(total, sessionState.manualNavTurn));
      return;
    }

    // When scrolled to the very bottom of the conversation, the user is viewing the latest turn
    if (sessionState.atBottom) {
      sessionState.currentTurnIdx = total;
      return;
    }

    const vpRect = vp ? vp.getBoundingClientRect() : host.getBoundingClientRect();
    const probeY = vpRect.top + Math.min(260, vpRect.height * 0.36);

    // Prefer exact step-index mapping across ALL rendered step elements (user messages, tool groups, agent replies)
    if (outline.length > 0) {
      const stepEls = host.querySelectorAll("[data-step-index]");
      let bestStep = -1;
      let firstVisibleStep = -1;
      for (let i = 0; i < stepEls.length; i++) {
        const el = stepEls[i];
        const sIdx = parseStepIndex(el);
        if (sIdx < 0) continue;
        const r = el.getBoundingClientRect();
        if (r.height === 0 && r.width === 0) continue;
        if (r.bottom >= vpRect.top && firstVisibleStep < 0) {
          firstVisibleStep = sIdx;
        }
        if (r.top <= probeY && r.bottom >= vpRect.top - 2000) {
          if (sIdx >= bestStep) bestStep = sIdx;
        }
      }
      const chosenStep = bestStep >= 0 ? bestStep : firstVisibleStep;
      if (chosenStep >= 0) {
        sessionState.currentTurnIdx = mapStepToTurn(chosenStep, outline);
        return;
      }
    }

    if (!domMsgs.length) {
      sessionState.currentTurnIdx = total;
      return;
    }

    let chosenIdx = 0;
    for (let i = 0; i < domMsgs.length; i++) {
      const r = domMsgs[i].getBoundingClientRect();
      if (r.top <= probeY) {
        chosenIdx = i;
      } else {
        break;
      }
    }
    const chosenStep = resolveElementStepIndex(domMsgs[chosenIdx]);
    if (outline.length > 0 && chosenStep >= 0) {
      sessionState.currentTurnIdx = mapStepToTurn(chosenStep, outline);
    } else {
      const offset = Math.max(0, total - domMsgs.length);
      sessionState.currentTurnIdx = offset + chosenIdx + 1;
    }
  }

  async function jumpToTurn(turnNumber) {
    const host = findChatOverlayHost();
    if (!host) return;
    const vp = findChatScrollViewport(host);
    const outline = sessionState.turnOutline;
    const clampedTurn = Math.max(1, Math.min(sessionState.totalTurns || turnNumber, turnNumber));
    sessionState.manualNavTurn = clampedTurn;
    sessionState.manualNavUntil = Date.now() + 750;
    sessionState.currentTurnIdx = clampedTurn;
    renderTitlebarTurnNav();

    const targetOutline = outline.find((t) => t.turnIndex === clampedTurn) || outline[clampedTurn - 1];
    const targetStep = targetOutline && targetOutline.startStepIndex != null ? targetOutline.startStepIndex : null;
    const targetEndStep = targetOutline && targetOutline.endStepIndex != null ? targetOutline.endStepIndex : targetStep;

    const tryFindTargetEl = () => {
      const domMsgs = getDomUserMessages(host);
      if (targetStep != null) {
        const exact = host.querySelector(`[data-testid="user-message"][data-step-index="${targetStep}"]`);
        if (exact) return exact;
        for (let i = 0; i < domMsgs.length; i++) {
          const s = resolveElementStepIndex(domMsgs[i]);
          if (s >= 0 && Math.abs(s - targetStep) <= 2) return domMsgs[i];
        }
        const exactAny = host.querySelector(`[data-step-index="${targetStep}"]`);
        if (exactAny) return exactAny;
        if (targetEndStep != null) {
          const allSteps = host.querySelectorAll("[data-step-index]");
          for (let i = 0; i < allSteps.length; i++) {
            const s = parseStepIndex(allSteps[i]);
            if (s >= targetStep && s <= targetEndStep) return allSteps[i];
          }
        }
      }
      if (!outline.length && domMsgs[clampedTurn - 1]) return domMsgs[clampedTurn - 1];
      if (domMsgs.length === sessionState.totalTurns && domMsgs[clampedTurn - 1]) return domMsgs[clampedTurn - 1];
      return null;
    };

    let el = tryFindTargetEl();
    if (!el && vp) {
      for (let attempt = 0; attempt < 14 && !el; attempt++) {
        vp.scrollTop = 0;
        vp.dispatchEvent(new Event("scroll"));
        const loadBtn = host.querySelector('[data-testid="load-more-status-pill"] button');
        if (loadBtn) loadBtn.click();
        await new Promise((r) => setTimeout(r, 200));
        el = tryFindTargetEl();
      }
    }

    if (el) {
      sessionState.manualNavUntil = Date.now() + 750;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.style.transition = "outline-color 260ms ease, box-shadow 260ms ease";
      el.style.boxShadow = "0 0 0 1.5px var(--primary, #007acc)";
      setTimeout(() => { el.style.boxShadow = ""; }, 1100);
      setTimeout(() => {
        updateVisibleTurnFromDOM();
        renderTitlebarTurnNav();
        if (sessionState.outlineOpen) renderOutlinePopover();
      }, 420);
    }
  }

  function jumpToTop() {
    sessionState.manualNavTurn = 1;
    sessionState.manualNavUntil = Date.now() + 650;
    const vp = findChatScrollViewport();
    if (vp) vp.scrollTo({ top: 0, behavior: "smooth" });
  }

  function jumpToBottom() {
    sessionState.manualNavTurn = sessionState.totalTurns || 1;
    sessionState.manualNavUntil = Date.now() + 650;
    const vp = findChatScrollViewport();
    if (vp) vp.scrollTo({ top: vp.scrollHeight, behavior: "smooth" });
  }

  // ---- Feature 1: Native Titlebar Turn Navigator + Dropdown Outline ----

  let boundViewport = null;
  let vpScrollRaf = false;

  function ensureScrollListener() {
    const vp = findChatScrollViewport();
    if (vp && vp !== boundViewport) {
      boundViewport = vp;
      const clearManualNav = () => {
        sessionState.manualNavTurn = 0;
        sessionState.manualNavUntil = 0;
      };
      vp.addEventListener("wheel", clearManualNav, { passive: true });
      vp.addEventListener("touchmove", clearManualNav, { passive: true });
      vp.addEventListener("pointerdown", clearManualNav, { passive: true });
      vp.addEventListener("scroll", () => {
        if (vpScrollRaf) return;
        vpScrollRaf = true;
        requestAnimationFrame(() => {
          vpScrollRaf = false;
          updateVisibleTurnFromDOM();
          renderTitlebarTurnNav();
        });
      }, { passive: true });
    }
  }

  function findTitlebarActionRow() {
    const host = findChatOverlayHost();
    if (host) {
      let anc = host.parentElement;
      while (anc && anc !== document.body) {
        const tb = anc.querySelector('[data-testid="pane-titlebar-toolbar"]');
        if (tb) {
          return tb.querySelector("div.flex.items-center") || tb;
        }
        anc = anc.parentElement;
      }
    }
    const tb = document.querySelector('[data-testid="pane-titlebar-toolbar"]');
    return tb ? (tb.querySelector("div.flex.items-center") || tb) : null;
  }

  function renderTitlebarTurnNav() {
    ensureStyles();
    ensureScrollListener();

    // Clean up any legacy overlay elements if present
    const legacyHud = document.getElementById("mgy-chat-top-hud");
    if (legacyHud) legacyHud.remove();
    const legacyStep = document.getElementById("mgy-jump-stepper");
    if (legacyStep) legacyStep.remove();

    const row = findTitlebarActionRow();
    if (!row) return;

    let group = document.getElementById("mgy-titlebar-turn-group");
    if (!group) {
      group = document.createElement("div");
      group.id = "mgy-titlebar-turn-group";
      group.setAttribute("data-mgy-ai-ui", "1");

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.id = "mgy-tb-prev";
      prevBtn.className = "mgy-tb-btn icon-only";
      prevBtn.title = T.prevTurn;
      prevBtn.innerHTML = ICONS.up;
      prevBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (sessionState.currentTurnIdx > 1) jumpToTurn(sessionState.currentTurnIdx - 1);
        else jumpToTop();
      });

      const outlineBtn = document.createElement("button");
      outlineBtn.type = "button";
      outlineBtn.id = "mgy-tb-outline";
      outlineBtn.className = "mgy-tb-btn";
      outlineBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        sessionState.outlineOpen = !sessionState.outlineOpen;
        if (sessionState.outlineOpen) {
          sessionState.ctxPopoverOpen = false;
          fetchActiveSessionMeta(true);
          maybeFetchChapters();
        }
        renderTitlebarTurnNav();
        renderOutlinePopover();
        renderContextPopover();
      });

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.id = "mgy-tb-next";
      nextBtn.className = "mgy-tb-btn icon-only";
      nextBtn.title = T.nextTurn;
      nextBtn.innerHTML = ICONS.down;
      nextBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (sessionState.currentTurnIdx < sessionState.totalTurns) jumpToTurn(sessionState.currentTurnIdx + 1);
        else jumpToBottom();
      });

      const sep = document.createElement("span");
      sep.className = "mgy-tb-sep";

      group.appendChild(prevBtn);
      group.appendChild(outlineBtn);
      group.appendChild(nextBtn);
      group.appendChild(sep);
    }

    if (group.parentElement !== row || row.firstElementChild !== group) {
      row.insertBefore(group, row.firstElementChild);
    }

    const cid = getActiveCascadeId();
    if (!cid || sessionState.totalTurns <= 0) {
      group.style.display = "none";
      return;
    }

    group.style.display = "inline-flex";
    const cur = Math.max(1, Math.min(sessionState.totalTurns, sessionState.currentTurnIdx || sessionState.totalTurns));

    const prevBtn = group.querySelector("#mgy-tb-prev");
    const outlineBtn = group.querySelector("#mgy-tb-outline");
    const nextBtn = group.querySelector("#mgy-tb-next");

    if (prevBtn) {
      prevBtn.style.display = sessionState.totalTurns >= 2 ? "inline-flex" : "none";
      prevBtn.disabled = cur <= 1 && sessionState.atTop;
    }
    if (outlineBtn) {
      outlineBtn.classList.toggle("active", !!sessionState.outlineOpen);
      outlineBtn.title = T.turnTip(cur, sessionState.totalTurns);
      outlineBtn.innerHTML = `${ICONS.toc}<span>${esc(T.turnFmt(cur, sessionState.totalTurns))}</span>`;
    }
    if (nextBtn) {
      const onLast = cur >= sessionState.totalTurns;
      nextBtn.style.display = (sessionState.totalTurns >= 2 || !sessionState.atBottom) ? "inline-flex" : "none";
      nextBtn.disabled = onLast && sessionState.atBottom;
      nextBtn.innerHTML = onLast ? ICONS.arrowDown : ICONS.down;
    }
  }

  function ensureBodyPopover(id) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("div");
      el.id = id;
      el.className = "mgy-native-popover";
      el.setAttribute("data-mgy-ai-ui", "1");
      el.addEventListener("click", (ev) => ev.stopPropagation());
      document.body.appendChild(el);
    } else if (el.parentElement !== document.body) {
      document.body.appendChild(el);
    }
    return el;
  }

  function renderOutlinePopover() {
    ensureStyles();
    const pop = ensureBodyPopover("mgy-outline-popover");
    const anchor = document.getElementById("mgy-tb-outline");

    if (!sessionState.outlineOpen || !anchor || !anchor.isConnected) {
      pop.style.display = "none";
      return;
    }

    const r = anchor.getBoundingClientRect();
    const rightGap = Math.max(12, window.innerWidth - r.right - 28);
    pop.style.top = `${Math.round(r.bottom + 6)}px`;
    pop.style.right = `${Math.round(rightGap)}px`;
    pop.style.left = "auto";
    pop.style.bottom = "auto";
    pop.style.display = "flex";

    let turns = sessionState.turnOutline.slice();
    if (!turns.length) {
      const domMsgs = getDomUserMessages();
      turns = domMsgs.map((el, i) => ({
        turnIndex: i + 1,
        startStepIndex: Number(el.getAttribute("data-step-index") || i),
        promptSummary: (el.textContent || "").replace(/^You said\s*/i, "").trim().slice(0, 100)
      }));
    }

    const q = (sessionState.outlineFilter || "").trim().toLowerCase();
    const filtered = q
      ? turns.filter((t) => String(t.promptSummary || "").toLowerCase().includes(q) || String(t.turnIndex) === q)
      : turns;

    const chapters = Array.isArray(sessionState.chapters) && !q ? sessionState.chapters : null;

    let listHtml = "";
    if (!filtered.length) {
      listHtml = `<div style="color:var(--muted-foreground,#6e6e6e);font-size:12px;padding:18px;text-align:center;">${esc(T.noTurns)}</div>`;
    } else if (chapters && chapters.length > 1) {
      chapters.forEach((ch, ci) => {
        const sIdx = ch.startStepIndex != null ? ch.startStepIndex : 0;
        const eIdx = ch.endStepIndex != null ? ch.endStepIndex : 999999;
        const chTurns = filtered.filter((t) => {
          const ts = t.startStepIndex != null ? t.startStepIndex : 0;
          return ts >= sIdx && ts <= eIdx;
        });
        if (!chTurns.length) return;
        const chKey = `ch-${ci}-${sIdx}`;
        const isCol = sessionState.collapsedChapters.has(chKey);
        listHtml += `
          <div style="margin-bottom:4px;">
            <button data-ch-toggle="${esc(chKey)}" type="button" style="width:100%;display:flex;align-items:center;gap:6px;padding:5px 8px;border:none;background:transparent;color:var(--secondary-foreground,#9d9d9d);border-radius:6px;font-size:11.5px;font-weight:600;cursor:pointer;text-align:left;">
              <span style="display:inline-flex;opacity:0.75;">${isCol ? ICONS.chevronRight : ICONS.chevronDownSm}</span>
              <span style="flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--foreground,#cccccc);">${esc(ch.title || (`Section ${ci + 1}`))}</span>
              <span style="font-size:10.5px;color:var(--muted-foreground,#6e6e6e);">${chTurns.length}</span>
            </button>
            ${isCol ? "" : `<div style="display:flex;flex-direction:column;gap:2px;margin-top:2px;padding-left:6px;">${chTurns.map(renderTurnRowHtml).join("")}</div>`}
          </div>
        `;
      });
    } else {
      listHtml = filtered.map(renderTurnRowHtml).join("");
    }

    pop.innerHTML = `
      <div style="padding:10px 12px;border-bottom:1px solid var(--border,#242424);display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-weight:600;font-size:12.5px;">${esc(T.outlineTitle)} <span style="color:var(--muted-foreground,#6e6e6e);font-weight:400;">(${turns.length})</span></span>
          <div style="display:inline-flex;align-items:center;gap:4px;">
            <button data-ol-top type="button" class="mgy-ghost-sm">${ICONS.toTop}<span>${esc(T.jumpTop)}</span></button>
            <button data-ol-bot type="button" class="mgy-ghost-sm">${ICONS.toBottom}<span>${esc(T.jumpBottom)}</span></button>
          </div>
        </div>
        <div style="position:relative;display:flex;align-items:center;">
          <span style="position:absolute;left:8px;display:inline-flex;color:var(--muted-foreground,#6e6e6e);pointer-events:none;">${ICONS.search}</span>
          <input data-ol-filter type="text" value="${esc(sessionState.outlineFilter)}" placeholder="${esc(T.filterPh)}" style="width:100%;box-sizing:border-box;padding:5px 8px 5px 26px;border-radius:7px;border:1px solid var(--border,#262626);background:var(--background,#101010);color:var(--foreground,#cccccc);font-size:12px;outline:none;" />
        </div>
      </div>
      <div data-ol-list style="flex:1 1 auto;overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:2px;">
        ${listHtml}
      </div>
    `;

    pop.querySelector("[data-ol-top]").addEventListener("click", () => jumpToTop());
    pop.querySelector("[data-ol-bot]").addEventListener("click", () => jumpToBottom());

    const filterInp = pop.querySelector("[data-ol-filter]");
    filterInp.addEventListener("input", () => {
      sessionState.outlineFilter = filterInp.value;
      const pos = filterInp.selectionStart;
      renderOutlinePopover();
      const nf = pop.querySelector("[data-ol-filter]");
      if (nf) {
        nf.focus();
        try { nf.setSelectionRange(pos, pos); } catch (_) {}
      }
    });
    filterInp.addEventListener("keydown", (ev) => ev.stopPropagation());

    pop.querySelectorAll("[data-ch-toggle]").forEach((b) => {
      b.addEventListener("click", () => {
        const k = b.getAttribute("data-ch-toggle");
        if (sessionState.collapsedChapters.has(k)) sessionState.collapsedChapters.delete(k);
        else sessionState.collapsedChapters.add(k);
        renderOutlinePopover();
      });
    });

    pop.querySelectorAll("[data-turn-jump]").forEach((row) => {
      row.addEventListener("click", () => {
        const tn = Number(row.getAttribute("data-turn-jump"));
        sessionState.outlineOpen = false;
        renderTitlebarTurnNav();
        renderOutlinePopover();
        jumpToTurn(tn);
      });
    });
  }

  function renderTurnRowHtml(t) {
    const idx = Number(t.turnIndex || 1);
    const active = idx === sessionState.currentTurnIdx;
    const summary = (t.promptSummary || "").trim() || `Turn #${idx}`;
    const metaParts = [];
    if (t.modelName) metaParts.push(t.modelName.replace(/\s*\([^)]*\)/g, ""));
    if (t.totalTools > 0) metaParts.push(T.toolsUnit(t.totalTools));
    return `
      <div data-turn-jump="${idx}" class="mgy-turn-item${active ? " active" : ""}">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;">
          <span style="font-weight:600;color:${active ? "var(--primary,#007acc)" : "var(--secondary-foreground,#9d9d9d)"};">#${idx}</span>
          <span style="color:var(--muted-foreground,#6e6e6e);font-size:10.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(metaParts.join(" · "))}</span>
        </div>
        <div style="font-size:12px;line-height:1.38;color:var(--foreground,#cccccc);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word;">${esc(summary)}</div>
      </div>
    `;
  }

  // ---- Feature 2: Native Composer Footer Context Window Ring + Popover ----

  function findComposerRightSlot() {
    const box = document.querySelector('[data-testid="agent-input-box"]') || document.querySelector('[data-testid="chat-composer"]');
    if (!box) return null;
    const footer = box.querySelector(".agy-composer-footer");
    if (!footer || !footer.lastElementChild) return null;
    return footer.lastElementChild;
  }

  function renderComposerContextButton() {
    ensureStyles();
    const rightSlot = findComposerRightSlot();
    if (!rightSlot) return;

    let btn = document.getElementById("mgy-composer-ctx-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "mgy-composer-ctx-btn";
      btn.setAttribute("data-mgy-ai-ui", "1");
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        sessionState.ctxPopoverOpen = !sessionState.ctxPopoverOpen;
        if (sessionState.ctxPopoverOpen) {
          sessionState.outlineOpen = false;
          fetchActiveSessionMeta(true);
        }
        renderComposerContextButton();
        renderContextPopover();
        renderTitlebarTurnNav();
        renderOutlinePopover();
      });
    }

    // Insert right before the Send/Mic button (last child of rightSlot)
    const sendTarget = rightSlot.lastElementChild;
    if (btn.parentElement !== rightSlot || (sendTarget && btn.nextElementSibling !== sendTarget)) {
      rightSlot.insertBefore(btn, sendTarget || null);
    }

    const cid = getActiveCascadeId();
    if (!cid) {
      btn.style.display = "none";
      btn.classList.remove("mgy-ctx-loading", "active");
      btn.removeAttribute("data-ctx-state");
      return;
    }

    const isLoaded = sessionState.loadedForCid === cid;
    if (!isLoaded) {
      btn.classList.add("mgy-ctx-loading");
      btn.classList.remove("active");
      btn.title = T.ctxLoadingTip;
      if (btn.getAttribute("data-ctx-state") !== "loading") {
        btn.setAttribute("data-ctx-state", "loading");
        btn.innerHTML = `<span class="mgy-ctx-skel-ring"></span><span class="mgy-ctx-skel-bar"></span>`;
      }
      btn.style.display = "inline-flex";
      return;
    }

    btn.classList.remove("mgy-ctx-loading");
    const cm = sessionState.contextMeter;
    const usedTok = cm ? Number(cm.usedTokens || 0) : 0;
    const sessTok = cm ? Number(cm.sessionTotalTokens || 0) : 0;
    const maxTok = cm ? Number(cm.maxTokens || 0) : 0;
    const pct = cm ? Math.max(0, Math.min(100, Number(cm.percentage || 0))) : 0;
    const col = pctColor(pct, true);
    const shortLabel = (usedTok <= 0 && sessTok <= 0)
      ? "0% · 0"
      : (maxTok > 0
          ? `${pct.toFixed(pct >= 10 ? 0 : 1)}% · ${fmtTok(usedTok)}`
          : `${fmtTok(sessTok || usedTok)}`);
    const fullTip = maxTok > 0
      ? `${T.ctxUsed}: ${pct.toFixed(1)}% (${fmtNum(usedTok)} / ${fmtNum(maxTok)})`
      : T.ctxTitle;

    btn.classList.toggle("active", !!sessionState.ctxPopoverOpen);
    btn.title = fullTip;
    const stateKey = `ready:${pct.toFixed(1)}:${shortLabel}`;
    if (btn.getAttribute("data-ctx-state") !== stateKey) {
      btn.setAttribute("data-ctx-state", stateKey);
      btn.innerHTML = `${contextRingSvg(pct, col)}<span>${esc(shortLabel)}</span>`;
    }
    btn.style.display = "inline-flex";
  }

  function renderContextPopover() {
    ensureStyles();
    const pop = ensureBodyPopover("mgy-ctx-popover");
    const btn = document.getElementById("mgy-composer-ctx-btn");
    const cm = sessionState.contextMeter || {
      percentage: 0,
      usedTokens: 0,
      maxTokens: 0,
      inputTokens: 0,
      outputTokens: 0,
      cacheReadTokens: 0,
      thinkingTokens: 0,
      sessionTotalTokens: 0
    };

    if (!sessionState.ctxPopoverOpen || !getActiveCascadeId() || !btn || !btn.isConnected) {
      pop.style.display = "none";
      return;
    }

    const r = btn.getBoundingClientRect();
    const rightGap = Math.max(12, window.innerWidth - r.right);
    const bottomGap = Math.max(12, window.innerHeight - r.top + 8);
    pop.style.bottom = `${Math.round(bottomGap)}px`;
    pop.style.right = `${Math.round(rightGap)}px`;
    pop.style.top = "auto";
    pop.style.left = "auto";
    pop.style.display = "flex";

    const pct = Math.max(0, Math.min(100, Number(cm.percentage || 0)));
    const col = pctColor(pct, true);
    const hitRate = cm.cacheHitRate != null
      ? (cm.cacheHitRate * (cm.cacheHitRate <= 1 ? 100 : 1)).toFixed(1) + "%"
      : (cm.sessionCacheHitRate != null ? (cm.sessionCacheHitRate * (cm.sessionCacheHitRate <= 1 ? 100 : 1)).toFixed(1) + "%" : "—");
    const speed = cm.tokensPerSecond ? `${Number(cm.tokensPerSecond).toFixed(1)} tok/s` : "—";
    const cost = cm.sessionCostUsd > 0 ? `$${Number(cm.sessionCostUsd).toFixed(3)}` : "—";

    const cats = cm.breakdown && Array.isArray(cm.breakdown.categories) ? cm.breakdown.categories : [];
    const topSteps = cm.breakdown && Array.isArray(cm.breakdown.topConsumers) ? cm.breakdown.topConsumers.slice(0, 3) : [];
    const subCount = Number(cm.subagentCount || 0);
    const subTok = Number(cm.subagentTotalTokens || 0);
    const hasSubSplit = subCount > 0 || subTok > 0;
    const mainTok = Number(cm.mainSessionTotalTokens != null ? cm.mainSessionTotalTokens : Math.max(0, Number(cm.sessionTotalTokens || 0) - subTok));
    const mainSteps = Number(cm.mainSessionSteps || 0);
    const subSteps = Number(cm.subagentSteps || 0);
    const mainCostStr = cm.mainSessionCostUsd > 0 ? ` · $${Number(cm.mainSessionCostUsd).toFixed(3)}` : "";
    const subCostStr = cm.subagentCostUsd > 0 ? ` · $${Number(cm.subagentCostUsd).toFixed(3)}` : "";

    pop.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span style="font-weight:600;font-size:12.5px;">${esc(T.ctxTitle)}</span>
        <button data-ctx-close type="button" style="background:transparent;border:none;color:var(--secondary-foreground,#9d9d9d);cursor:pointer;padding:2px;display:inline-flex;">${ICONS.close}</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;padding:8px 10px;border-radius:8px;background:var(--background,#101010);border:1px solid var(--border,#242424);">
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;">
          <span style="color:var(--secondary-foreground,#9d9d9d);">${esc(T.ctxUsed)}</span>
          <span style="font-weight:600;color:${col};font-variant-numeric:tabular-nums;">${pct.toFixed(1)}% (${fmtTok(cm.usedTokens)} / ${fmtTok(cm.maxTokens)})</span>
        </div>
        <div style="height:5px;border-radius:999px;background:var(--secondary,#272727);overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${col};border-radius:999px;"></div>
        </div>
        ${cm.compacted ? `<div style="font-size:11px;color:var(--link,#6a9fcb);">${esc(T.ctxCompacted(cm.checkpointCount || 1))}</div>` : ""}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;font-size:11.5px;font-variant-numeric:tabular-nums;">
        <div style="padding:5px 8px;border-radius:6px;border:1px solid var(--border,#242424);display:flex;justify-content:space-between;"><span style="color:var(--secondary-foreground,#9d9d9d);">${esc(T.turnIn)}</span><b>${fmtTok(cm.inputTokens)}</b></div>
        <div style="padding:5px 8px;border-radius:6px;border:1px solid var(--border,#242424);display:flex;justify-content:space-between;"><span style="color:var(--secondary-foreground,#9d9d9d);">${esc(T.turnOut)}</span><b>${fmtTok(cm.outputTokens)}</b></div>
        <div style="padding:5px 8px;border-radius:6px;border:1px solid var(--border,#242424);display:flex;justify-content:space-between;"><span style="color:var(--secondary-foreground,#9d9d9d);">${esc(T.turnCache)}</span><b>${fmtTok(cm.cacheReadTokens)}</b></div>
        <div style="padding:5px 8px;border-radius:6px;border:1px solid var(--border,#242424);display:flex;justify-content:space-between;"><span style="color:var(--secondary-foreground,#9d9d9d);">${esc(T.turnThink)}</span><b>${fmtTok(cm.thinkingTokens)}</b></div>
        <div style="padding:5px 8px;border-radius:6px;border:1px solid var(--border,#242424);display:flex;justify-content:space-between;"><span style="color:var(--secondary-foreground,#9d9d9d);">${esc(T.cacheHit)}</span><b>${esc(hitRate)}</b></div>
        <div style="padding:5px 8px;border-radius:6px;border:1px solid var(--border,#242424);display:flex;justify-content:space-between;"><span style="color:var(--secondary-foreground,#9d9d9d);">${esc(T.genSpeed)}</span><b>${esc(speed)}</b></div>
        <div style="padding:5px 8px;border-radius:6px;border:1px solid var(--border,#242424);display:flex;justify-content:space-between;"><span style="color:var(--secondary-foreground,#9d9d9d);">${esc(T.sessTotal)}</span><b>${fmtTok(cm.sessionTotalTokens)}</b></div>
        <div style="padding:5px 8px;border-radius:6px;border:1px solid var(--border,#242424);display:flex;justify-content:space-between;"><span style="color:var(--secondary-foreground,#9d9d9d);">${esc(T.estCost)}</span><b>${esc(cost)}</b></div>
      </div>
      ${hasSubSplit ? `
        <div style="display:flex;flex-direction:column;gap:4px;padding:7px 9px;border-radius:7px;border:1px solid var(--border,#242424);background:var(--background,#101010);font-size:11.5px;font-variant-numeric:tabular-nums;">
          <div style="font-size:11px;color:var(--muted-foreground,#6e6e6e);">${esc(T.sessSplitTitle)}</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="color:var(--secondary-foreground,#9d9d9d);">${esc(T.sessMainLabel(mainSteps))}</span>
            <b>${fmtTok(mainTok)}<span style="font-weight:400;color:var(--muted-foreground,#6e6e6e);">${esc(mainCostStr)}</span></b>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="color:var(--secondary-foreground,#9d9d9d);">${esc(T.sessSubLabel(Math.max(1, subCount), subSteps))}</span>
            <b>${fmtTok(subTok)}<span style="font-weight:400;color:var(--muted-foreground,#6e6e6e);">${esc(subCostStr)}</span></b>
          </div>
        </div>
      ` : ""}
      ${cats.length ? `
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="font-size:11px;color:var(--muted-foreground,#6e6e6e);">${esc(T.composition)}</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;font-size:11px;">
            ${cats.map((c) => `<span style="padding:2px 7px;border-radius:6px;background:var(--secondary,#272727);color:var(--secondary-foreground,#9d9d9d);">${esc(c.key || c.label || "")}: <b style="color:var(--foreground,#cccccc);">${fmtTok(c.tokens)}</b> (${Number(c.percent || 0).toFixed(0)}%)</span>`).join("")}
          </div>
        </div>
      ` : ""}
      ${topSteps.length ? `
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="font-size:11px;color:var(--muted-foreground,#6e6e6e);">${esc(T.topSteps)}</div>
          ${topSteps.map((s) => `
            <button data-jump-step="${Number(s.stepIndex || 0)}" type="button" style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;border-radius:6px;border:1px solid var(--border,#242424);background:transparent;color:var(--foreground,#cccccc);cursor:pointer;font-size:11px;text-align:left;">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">#${Number(s.stepIndex || 0)} · ${esc(s.label || s.kind || "step")}</span>
              <b style="flex:0 0 auto;color:var(--secondary-foreground,#9d9d9d);">${fmtTok(s.tokens)}</b>
            </button>
          `).join("")}
        </div>
      ` : ""}
      <button data-ctx-compact type="button" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:7px 10px;border-radius:7px;border:1px solid var(--border,#2a2a2a);background:var(--secondary,#272727);color:var(--foreground,#cccccc);font-size:12px;font-weight:500;cursor:pointer;">
        ${ICONS.compress}<span>${esc(T.compactBtn)}</span>
      </button>
    `;

    pop.querySelector("[data-ctx-close]").addEventListener("click", () => {
      sessionState.ctxPopoverOpen = false;
      renderComposerContextButton();
      renderContextPopover();
    });
    pop.querySelector("[data-ctx-compact]").addEventListener("click", async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const cid = getActiveCascadeId();
      if (!cid) return;
      const compactBtn = ev.currentTarget;
      compactBtn.disabled = true;
      compactBtn.style.opacity = "0.65";
      compactBtn.innerHTML = `${ICONS.compress}<span>${esc(T.compactSending)}</span>`;
      const ok = await sendCascadeDirectText(cid, "/compact");
      sessionState.ctxPopoverOpen = false;
      renderComposerContextButton();
      renderContextPopover();
      if (ok) {
        showInAppToast("done", T.compactSentTitle, T.compactSentBody, cid);
        setTimeout(() => fetchActiveSessionMeta(true), 450);
      } else {
        showInAppToast("error", T.notifErrorTitle, T.compactFailBody, cid);
      }
    });
    pop.querySelectorAll("[data-jump-step]").forEach((b) => {
      b.addEventListener("click", () => {
        const targetStep = Number(b.getAttribute("data-jump-step"));
        const turns = sessionState.turnOutline;
        let tNum = 1;
        for (let i = 0; i < turns.length; i++) {
          if ((turns[i].startStepIndex || 0) <= targetStep) tNum = turns[i].turnIndex || (i + 1);
        }
        sessionState.ctxPopoverOpen = false;
        renderComposerContextButton();
        renderContextPopover();
        jumpToTurn(tNum);
      });
    });
  }

  // ---- Feature 4: Next-Prompt Suggestions Strip Above Input Card ----

  function renderNextPromptBar() {
    const inputBox = document.querySelector('[data-testid="agent-input-box"]');
    const cardOuter = document.getElementById("antigravity.agentSidePanelInputBox") || document.querySelector('[data-testid="chat-composer"]');
    if (!cardOuter || !cardOuter.parentElement) return;
    ensureStyles();

    const mountParent = (inputBox && cardOuter.parentElement === inputBox) ? inputBox : cardOuter.parentElement;

    let bar = document.getElementById("mgy-next-prompt-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "mgy-next-prompt-bar";
      bar.setAttribute("data-mgy-ai-ui", "1");
      mountParent.insertBefore(bar, cardOuter);
    } else if (bar.parentElement !== mountParent || bar.nextElementSibling !== cardOuter) {
      mountParent.insertBefore(bar, cardOuter);
    }

    const sugs = Array.isArray(sessionState.suggestedResponses)
      ? sessionState.suggestedResponses.map((s) => String(s || "").trim()).filter(Boolean)
      : [];
    const isIdle = !sessionState.status || sessionState.status.includes("IDLE");
    const sugKey = sessionState.cascadeId + "::" + sugs.join("|");

    if (!sugs.length || !isIdle || sessionState.dismissedSugKey === sugKey) {
      bar.style.display = "none";
      bar.textContent = "";
      return;
    }

    bar.style.display = "flex";
    bar.innerHTML = `
      <span style="font-size:11px;color:var(--muted-foreground,#6e6e6e);margin-right:2px;">${esc(T.nextSugLabel)}</span>
      ${sugs.slice(0, 3).map((s, idx) => `
        <span class="mgy-sug-chip">
          <button data-sug-send="${idx}" type="button" class="mgy-sug-send" title="${esc(s)}">
            ${ICONS.reply}
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(s)}</span>
          </button>
          <button data-sug-edit="${idx}" type="button" class="mgy-sug-edit" title="${esc(T.editTip)}">${ICONS.edit}</button>
        </span>
      `).join("")}
      <button data-sug-dismiss type="button" title="${esc(T.dismissTip)}" style="margin-left:auto;background:transparent;border:none;color:var(--muted-foreground,#6e6e6e);cursor:pointer;padding:3px;display:inline-flex;">${ICONS.closeSm}</button>
    `;

    bar.querySelectorAll("[data-sug-send]").forEach((b) => {
      b.addEventListener("click", (ev) => {
        ev.preventDefault();
        const s = sugs[Number(b.getAttribute("data-sug-send"))];
        if (s) {
          sessionState.dismissedSugKey = sugKey;
          renderNextPromptBar();
          fillComposerText(s, true);
        }
      });
    });
    bar.querySelectorAll("[data-sug-edit]").forEach((b) => {
      b.addEventListener("click", (ev) => {
        ev.preventDefault();
        const s = sugs[Number(b.getAttribute("data-sug-edit"))];
        if (s) fillComposerText(s, false);
      });
    });
    const dis = bar.querySelector("[data-sug-dismiss]");
    if (dis) {
      dis.addEventListener("click", () => {
        sessionState.dismissedSugKey = sugKey;
        renderNextPromptBar();
      });
    }
  }

  function syncConversationWidgets() {
    renderTitlebarTurnNav();
    renderComposerContextButton();
    renderNextPromptBar();
  }

  // ---- Feature 5: Browser Live Notifications + Native System Settings Integration ----

  const notifPrefs = {
    enabled: (() => {
      try {
        const v = localStorage.getItem("mgy_desktop_notif_enabled");
        return v === null ? true : v === "1";
      } catch (_) { return true; }
    })(),
    sound: (() => {
      try {
        const v = localStorage.getItem("mgy_desktop_notif_sound");
        return v === null ? true : v === "1";
      } catch (_) { return true; }
    })()
  };

  let prevSummariesMap = null;
  let titleBlinkTimer = null;
  let baseDocTitle = document.title || "Multigravity";
  let audioCtx = null;

  function playAlertChime(kind) {
    if (!notifPrefs.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const notes = kind === "action" ? [587.33, 880] : (kind === "error" ? [330, 261.63] : [523.25, 659.25, 783.99]);
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.11);
        gain.gain.setValueAtTime(0.001, now + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.11 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.24);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.11);
        osc.stop(now + i * 0.11 + 0.25);
      });
    } catch (_) {}
  }

  function startTitleBlink(badgeText) {
    if (!document.hidden) return;
    stopTitleBlink();
    baseDocTitle = document.title.replace(/^\[[^\]]+\]\s*/, "") || "Multigravity";
    let flip = false;
    titleBlinkTimer = setInterval(() => {
      if (!document.hidden) {
        stopTitleBlink();
        return;
      }
      flip = !flip;
      document.title = flip ? `[${badgeText}] ${baseDocTitle}` : baseDocTitle;
    }, 1100);
  }

  function stopTitleBlink() {
    if (titleBlinkTimer) {
      clearInterval(titleBlinkTimer);
      titleBlinkTimer = null;
      document.title = baseDocTitle;
    }
  }

  window.addEventListener("focus", stopTitleBlink);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) stopTitleBlink();
  });

  const activeSysNotifs = new Map();

  function showInAppToast(kind, heading, body, cascadeId, sysNotif) {
    ensureStyles();
    let stack = document.getElementById("mgy-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "mgy-toast-stack";
      stack.setAttribute("data-mgy-ai-ui", "1");
      document.body.appendChild(stack);
    }
    if (cascadeId) {
      stack.querySelectorAll(`[data-notif-cid="${CSS.escape(cascadeId)}"]`).forEach((oldEl) => oldEl.remove());
    }

    const iconSvg = kind === "action" ? ICONS.bell : (kind === "error" ? ICONS.alertCircle : ICONS.checkCircle);
    const iconColor = kind === "action"
      ? "var(--warning, #e8975f)"
      : (kind === "error" ? "var(--error, #de5555)" : "var(--success, #7aae66)");

    const item = document.createElement("div");
    item.className = "mgy-notif-toast";
    if (cascadeId) item.setAttribute("data-notif-cid", cascadeId);
    item.innerHTML = `
      <span style="display:inline-flex;margin-top:2px;color:${iconColor};flex:0 0 auto;">${iconSvg}</span>
      <div style="flex:1 1 auto;min-width:0;">
        <div style="font-weight:600;font-size:12.5px;">${esc(heading)}</div>
        <div style="color:var(--secondary-foreground,#9d9d9d);font-size:12px;margin-top:2px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word;">${esc(body)}</div>
        ${cascadeId ? `<div style="font-size:11px;color:var(--link,#6a9fcb);margin-top:4px;">${esc(T.notifClickView)}</div>` : ""}
      </div>
      <button data-notif-close type="button" class="mgy-notif-close" aria-label="Close" title="${esc(T.dismissTip)}">${ICONS.closeSm}</button>
    `;

    const dismissBoth = () => {
      item.remove();
      if (sysNotif) {
        try { sysNotif.close(); } catch (_) {}
      }
      if (cascadeId && activeSysNotifs.get(cascadeId) === sysNotif) {
        activeSysNotifs.delete(cascadeId);
      }
    };

    const closeBtn = item.querySelector("[data-notif-close]");
    if (closeBtn) {
      closeBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        dismissBoth();
      });
    }

    item.addEventListener("click", (ev) => {
      if (ev.target && ev.target.closest && ev.target.closest("[data-notif-close]")) return;
      dismissBoth();
      if (cascadeId && getActiveCascadeId() !== cascadeId) {
        history.pushState(null, "", `/c/${cascadeId}`);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
    });

    stack.appendChild(item);
    return item;
  }

  function dispatchConversationNotification(kind, title, cascadeId, forceEvenIfActive) {
    if (!notifPrefs.enabled && !forceEvenIfActive) return;
    const isViewingSame = !document.hidden && document.hasFocus() && cascadeId && getActiveCascadeId() === cascadeId;
    if (isViewingSame && !forceEvenIfActive) return;

    const heading = kind === "action" ? T.notifActionTitle : (kind === "error" ? T.notifErrorTitle : T.notifDoneTitle);

    playAlertChime(kind);
    startTitleBlink(heading);

    let sysNotif = null;
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        if (cascadeId && activeSysNotifs.has(cascadeId)) {
          try { activeSysNotifs.get(cascadeId).close(); } catch (_) {}
          activeSysNotifs.delete(cascadeId);
        }
        const n = new Notification(heading, {
          body: title,
          tag: "mgy-" + (cascadeId || "test"),
          requireInteraction: true
        });
        sysNotif = n;
        if (cascadeId) activeSysNotifs.set(cascadeId, n);
        n.onclick = () => {
          window.focus();
          if (cascadeId) {
            const stack = document.getElementById("mgy-toast-stack");
            if (stack) {
              stack.querySelectorAll(`[data-notif-cid="${CSS.escape(cascadeId)}"]`).forEach((el) => el.remove());
            }
            if (getActiveCascadeId() !== cascadeId) {
              history.pushState(null, "", `/c/${cascadeId}`);
              window.dispatchEvent(new PopStateEvent("popstate"));
            }
            activeSysNotifs.delete(cascadeId);
          }
          n.close();
        };
      } catch (_) {}
    }

    showInAppToast(kind, heading, title, cascadeId, sysNotif);
  }

  function buildNotificationControlsHtml() {
    const hasSys = "Notification" in window && window.isSecureContext;
    const perm = ("Notification" in window) ? Notification.permission : "unsupported";
    const permText = !hasSys
      ? T.notifInsecure
      : (perm === "granted" ? T.notifGranted : (perm === "denied" ? T.notifDenied : perm));

    return `
      <div class="bg-transparent rounded-xl border border-border overflow-hidden divide-y divide-border" style="border:1px solid var(--border,#242424);border-radius:12px;overflow:hidden;">
        <div style="padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--border,#242424);">
          <div style="display:flex;flex-direction:column;gap:2px;">
            <span style="font-size:13px;color:var(--foreground,#cccccc);">${esc(T.notifEnable)}</span>
            <span style="font-size:12px;color:var(--muted-foreground,#6e6e6e);">${esc(T.notifEnableDesc)}</span>
          </div>
          <button data-nf-switch="enabled" type="button" role="switch" aria-checked="${notifPrefs.enabled ? "true" : "false"}" class="mgy-switch"><span class="mgy-switch-thumb"></span></button>
        </div>
        <div style="padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--border,#242424);">
          <div style="display:flex;flex-direction:column;gap:2px;">
            <span style="font-size:13px;color:var(--foreground,#cccccc);">${esc(T.notifSound)}</span>
            <span style="font-size:12px;color:var(--muted-foreground,#6e6e6e);">${esc(T.notifSoundDesc)}</span>
          </div>
          <button data-nf-switch="sound" type="button" role="switch" aria-checked="${notifPrefs.sound ? "true" : "false"}" class="mgy-switch"><span class="mgy-switch-thumb"></span></button>
        </div>
        <div style="padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div style="display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto;">
            <span style="font-size:13px;color:var(--foreground,#cccccc);">${esc(T.notifSysPerm)}</span>
            <span style="font-size:12px;color:var(--muted-foreground,#6e6e6e);">${esc(permText)}</span>
          </div>
          <div style="display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;">
            ${hasSys && perm === "default" ? `
              <button data-nf-grant type="button" style="height:28px;padding:0 11px;border-radius:7px;border:none;background:var(--primary,#007acc);color:var(--primary-foreground,#ffffff);font-size:12px;font-weight:500;cursor:pointer;">${esc(T.notifGrantBtn)}</button>
            ` : ""}
            <button data-nf-test type="button" style="height:28px;padding:0 11px;border-radius:7px;border:1px solid var(--border,#2a2a2a);background:var(--secondary,#272727);color:var(--foreground,#cccccc);font-size:12px;font-weight:500;cursor:pointer;">${esc(T.notifTestBtn)}</button>
          </div>
        </div>
      </div>
    `;
  }

  function bindNotificationControlEvents(container, rerender) {
    container.querySelectorAll("[data-nf-switch]").forEach((sw) => {
      sw.addEventListener("click", () => {
        const key = sw.getAttribute("data-nf-switch");
        notifPrefs[key] = !notifPrefs[key];
        try {
          localStorage.setItem(
            key === "enabled" ? "mgy_desktop_notif_enabled" : "mgy_desktop_notif_sound",
            notifPrefs[key] ? "1" : "0"
          );
        } catch (_) {}
        rerender();
      });
    });
    const grantBtn = container.querySelector("[data-nf-grant]");
    if (grantBtn) {
      grantBtn.addEventListener("click", async () => {
        try { await Notification.requestPermission(); } catch (_) {}
        rerender();
      });
    }
    const testBtn = container.querySelector("[data-nf-test]");
    if (testBtn) {
      testBtn.addEventListener("click", () => {
        dispatchConversationNotification("done", T.notifTestBody, getActiveCascadeId(), true);
      });
    }
  }

  // Mount directly inside Antigravity's native System Settings -> Notifications screen (P9b)
  function mountInNativeNotificationsSettings() {
    const navBtn = document.querySelector('[data-testid="settings-nav-item-Notifications"]');
    if (!navBtn) return;

    const containers = document.querySelectorAll("div.max-w-2xl.mx-auto");
    let targetCol = null;
    for (let i = 0; i < containers.length; i++) {
      const c = containers[i];
      const hdr = c.firstElementChild;
      const txt = ((hdr ? hdr.textContent : c.textContent) || "").slice(0, 160);
      if (txt.includes("消息与通知") || txt.includes("Notifications") || txt.includes("通知偏好") || txt.includes("通知設定")) {
        targetCol = c;
        break;
      }
    }
    if (!targetCol) return;

    ensureStyles();
    let sec = targetCol.querySelector("#mgy-native-notif-section");
    if (!sec) {
      sec = document.createElement("div");
      sec.id = "mgy-native-notif-section";
      sec.className = "space-y-2";
      sec.setAttribute("data-mgy-ai-ui", "1");
      targetCol.appendChild(sec);
      renderNativeNotifSection(sec);
    }
  }

  function renderNativeNotifSection(sec) {
    if (!sec || !sec.isConnected) return;
    sec.innerHTML = `
      <div class="flex flex-col gap-1">
        <h3 class="m-0 font-medium">${esc(T.notifSecTitle)}</h3>
      </div>
      ${buildNotificationControlsHtml()}
    `;
    bindNotificationControlEvents(sec, () => renderNativeNotifSection(sec));
  }

  // ---- Feature 6: Configurable File Inline Preview Limit & Direct Disk-Streamed Download ----

  const fileLimitPrefs = {
    maxPreviewMB: (() => {
      try {
        const v = Number(localStorage.getItem("mgy_max_preview_mb") || "50");
        return Number.isFinite(v) && v >= 5 ? v : 50;
      } catch (_) { return 50; }
    })(),
    maxDownloadMB: (() => {
      try {
        const raw = localStorage.getItem("mgy_max_download_mb");
        if (raw === null) return 0;
        const v = Number(raw);
        return Number.isFinite(v) && v >= 0 ? v : 0;
      } catch (_) { return 0; }
    })()
  };

  async function pullFileLimitsFromGateway() {
    try {
      const res = await fetch("/gateway/file-limits", { credentials: "same-origin" });
      if (!res.ok) return;
      const d = await res.json();
      if (!d || typeof d !== "object") return;
      if (typeof d.maxPreviewMB === "number" && d.maxPreviewMB >= 5) {
        fileLimitPrefs.maxPreviewMB = d.maxPreviewMB;
        try { localStorage.setItem("mgy_max_preview_mb", String(d.maxPreviewMB)); } catch (_) {}
      }
      if (typeof d.maxDownloadMB === "number" && d.maxDownloadMB >= 0) {
        fileLimitPrefs.maxDownloadMB = d.maxDownloadMB;
        try { localStorage.setItem("mgy_max_download_mb", String(d.maxDownloadMB)); } catch (_) {}
      }
      const sec = document.getElementById("mgy-native-file-limits-section");
      if (sec && sec.isConnected) renderNativeFileLimitsSection(sec);
    } catch (_) {}
  }

  async function pushFileLimitsToGateway(patch) {
    if (typeof patch.maxPreviewMB === "number") {
      fileLimitPrefs.maxPreviewMB = patch.maxPreviewMB;
      try { localStorage.setItem("mgy_max_preview_mb", String(patch.maxPreviewMB)); } catch (_) {}
    }
    if (typeof patch.maxDownloadMB === "number") {
      fileLimitPrefs.maxDownloadMB = patch.maxDownloadMB;
      try { localStorage.setItem("mgy_max_download_mb", String(patch.maxDownloadMB)); } catch (_) {}
    }
    try {
      await fetch("/gateway/file-limits", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch)
      });
    } catch (_) {}
  }

  window.__mgyPreviewLimitBytes = function(_isMedia) {
    const mb = Number(fileLimitPrefs.maxPreviewMB) > 0 ? Number(fileLimitPrefs.maxPreviewMB) : 50;
    return mb * 1024 * 1024;
  };

  window.__mgyPreviewBlockedMsg = function(sizeBytes, capBytes) {
    const sizeMB = Math.max(1, Math.ceil((Number(sizeBytes) || 0) / 1048576));
    const capMB = Math.max(1, Math.round((Number(capBytes) || 52428800) / 1048576));
    return T.previewBlockedMsg(sizeMB, capMB);
  };

  function buildGatewayRawDownloadUrl(rawUri, convId) {
    let clean = String(rawUri || "").trim();
    if (!clean) return "";
    try {
      if (clean.startsWith("file://")) {
        clean = decodeURIComponent(clean.slice(7));
      } else if (/^[a-z0-9+.-]+:\/\//i.test(clean) && !clean.startsWith("http://") && !clean.startsWith("https://")) {
        const u = new URL(clean);
        clean = decodeURIComponent(u.pathname || "");
      }
    } catch (_) {}
    clean = clean.split("#")[0].split("?")[0];
    if (!clean) return "";
    const params = new URLSearchParams();
    params.set("uri", clean);
    const cid = convId || getActiveCascadeId() || "";
    if (cid) params.set("cascade_id", cid);
    params.set("download", "1");
    return `/api/v1/files/raw?${params.toString()}`;
  }

  window.__mgyTriggerDirectDownload = function(rawUri, convId, knownSizeBytes) {
    const maxDlMB = Number(fileLimitPrefs.maxDownloadMB) || 0;
    if (maxDlMB > 0 && Number(knownSizeBytes) > maxDlMB * 1048576) {
      const sizeMB = Math.ceil(Number(knownSizeBytes) / 1048576);
      showInAppToast("error", T.notifErrorTitle, T.downloadBlockedMsg(sizeMB, maxDlMB), "");
      return true;
    }
    const dlUrl = buildGatewayRawDownloadUrl(rawUri, convId);
    if (!dlUrl) return false;
    const a = document.createElement("a");
    a.href = dlUrl;
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1000);
    return true;
  };

  window.__mgyRenderDirectDownloadBtn = function(ReactObj, rawUri, convId, sizeBytes) {
    if (!ReactObj || typeof ReactObj.createElement !== "function" || !rawUri) return null;
    const sizeMB = sizeBytes > 0 ? Math.max(1, Math.ceil(Number(sizeBytes) / 1048576)) : 0;
    return ReactObj.createElement(
      "button",
      {
        type: "button",
        onClick: (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          window.__mgyTriggerDirectDownload(rawUri, convId, sizeBytes);
        },
        style: {
          marginTop: "14px",
          height: "32px",
          padding: "0 14px",
          borderRadius: "8px",
          border: "1px solid var(--border, #2a2a2a)",
          background: "var(--primary, #007acc)",
          color: "var(--primary-foreground, #ffffff)",
          fontSize: "12.5px",
          fontWeight: 500,
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: "6px"
        }
      },
      T.directDownloadBtn(sizeMB)
    );
  };

  function renderNativeFileLimitsSection(sec) {
    if (!sec || !sec.isConnected) return;
    const prevOpts = [
      { v: 20, label: "20 MB" },
      { v: 50, label: "50 MB" },
      { v: 100, label: "100 MB" },
      { v: 200, label: "200 MB" },
      { v: 500, label: "500 MB" }
    ];
    const dlOpts = [
      { v: 200, label: "200 MB" },
      { v: 500, label: "500 MB" },
      { v: 1024, label: "1 GB" },
      { v: 2048, label: "2 GB" },
      { v: 0, label: T.fileUnlimited }
    ];
    const curPrev = prevOpts.some((o) => o.v === fileLimitPrefs.maxPreviewMB) ? fileLimitPrefs.maxPreviewMB : 50;
    const curDl = dlOpts.some((o) => o.v === fileLimitPrefs.maxDownloadMB) ? fileLimitPrefs.maxDownloadMB : 0;

    sec.innerHTML = `
      <div class="flex items-center justify-between gap-4 rounded-lg border border-border p-4" style="margin-bottom:12px;">
        <div>
          <label for="mgy-desktop-preview-limit" class="text-sm font-medium">${esc(T.filePreviewTitle)}</label>
          <p class="text-sm text-muted-foreground">${esc(T.filePreviewDesc)}</p>
        </div>
        <select id="mgy-desktop-preview-limit" class="rounded-md border border-border bg-background p-2 text-sm text-foreground">
          ${prevOpts.map((o) => `<option value="${o.v}"${o.v === curPrev ? " selected" : ""}>${esc(o.label)}</option>`).join("")}
        </select>
      </div>
      <div class="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
        <div>
          <label for="mgy-desktop-download-limit" class="text-sm font-medium">${esc(T.fileDownloadTitle)}</label>
          <p class="text-sm text-muted-foreground">${esc(T.fileDownloadDesc)}</p>
        </div>
        <select id="mgy-desktop-download-limit" class="rounded-md border border-border bg-background p-2 text-sm text-foreground">
          ${dlOpts.map((o) => `<option value="${o.v}"${o.v === curDl ? " selected" : ""}>${esc(o.label)}</option>`).join("")}
        </select>
      </div>
    `;

    const prevSel = sec.querySelector("#mgy-desktop-preview-limit");
    if (prevSel) {
      prevSel.addEventListener("change", () => {
        pushFileLimitsToGateway({ maxPreviewMB: Number(prevSel.value) });
      });
    }
    const dlSel = sec.querySelector("#mgy-desktop-download-limit");
    if (dlSel) {
      dlSel.addEventListener("change", () => {
        pushFileLimitsToGateway({ maxDownloadMB: Number(dlSel.value) });
      });
    }
  }

  function mountInNativeGeneralSettings() {
    const orderSelect = document.getElementById("mgy-desktop-conversation-order");
    if (!orderSelect) return;
    const orderCard = orderSelect.closest("div.rounded-lg.border");
    const parentCol = orderCard ? orderCard.parentElement : null;
    if (!parentCol) return;

    let sec = parentCol.querySelector("#mgy-native-file-limits-section");
    if (!sec) {
      sec = document.createElement("div");
      sec.id = "mgy-native-file-limits-section";
      sec.setAttribute("data-mgy-ai-ui", "1");
      if (orderCard.nextSibling) {
        parentCol.insertBefore(sec, orderCard.nextSibling);
      } else {
        parentCol.appendChild(sec);
      }
      renderNativeFileLimitsSection(sec);
    }
  }

  // ---- Feature 3: Multi-Account Cockpit Quotas + Token History + Alerts Modal ----

  const cockpitState = {
    tab: "accounts", // "accounts" | "tokens" | "notif"
    quotas: null,
    tokenHistory: null,
    loadingQuotas: false,
    loadingTokens: false,
    switchingId: "",
    maskEmail: (() => {
      try { return localStorage.getItem("mgy_cockpit_mask_email") === "1"; } catch (_) { return false; }
    })()
  };

  function calcWeeklyPaceBadge(weeklyBucket) {
    if (!weeklyBucket || typeof weeklyBucket.remaining_percent !== "number" || !weeklyBucket.reset_time) return null;
    const resetMs = Date.parse(weeklyBucket.reset_time);
    if (!Number.isFinite(resetMs)) return null;
    const remSec = Math.max(0, (resetMs - serverNow()) / 1000);
    const weekSec = 7 * 86400;
    if (remSec <= 0 || remSec > weekSec) return null;
    const idealRemainingPct = (remSec / weekSec) * 100;
    const diff = weeklyBucket.remaining_percent - idealRemainingPct;
    const healthy = diff >= -8;
    return {
      healthy: healthy,
      label: healthy ? T.paceOk : T.paceFast
    };
  }

  function openCockpitModal(initialTab) {
    ensureStyles();
    if (initialTab) cockpitState.tab = initialTab;
    let bd = document.getElementById("mgy-pt-backdrop");
    if (bd) bd.remove();

    bd = document.createElement("div");
    bd.id = "mgy-pt-backdrop";
    bd.setAttribute("data-mgy-ai-ui", "1");
    bd.addEventListener("click", (ev) => { if (ev.target === bd) bd.remove(); });

    const modal = document.createElement("div");
    modal.id = "mgy-pt-modal";
    bd.appendChild(modal);
    document.body.appendChild(bd);

    renderCockpitModalInner(modal);
    loadCockpitQuotas(false, modal);
    loadTokenHistory(false, modal);
  }

  window.__mgyOpenCockpitModal = openCockpitModal;
  window.__mgyOpenNotifSettings = () => openCockpitModal("notif");

  async function loadCockpitQuotas(manual, modalEl) {
    if (cockpitState.loadingQuotas) return;
    cockpitState.loadingQuotas = true;
    renderCockpitModalInner(modalEl);
    try {
      const url = manual ? "/api/v1/cockpit/refresh?mode=manual" : "/api/v1/cockpit/quotas";
      const res = await fetch(url, {
        method: manual ? "POST" : "GET",
        credentials: "same-origin"
      });
      if (res.ok) {
        cockpitState.quotas = await res.json();
      }
      if (manual && window.__mgyRefreshSidebarQuota) {
        window.__mgyRefreshSidebarQuota();
      }
    } catch (_) {
    } finally {
      cockpitState.loadingQuotas = false;
      renderCockpitModalInner(modalEl);
    }
  }

  async function loadTokenHistory(force, modalEl) {
    if (cockpitState.loadingTokens) return;
    cockpitState.loadingTokens = true;
    renderCockpitModalInner(modalEl);
    try {
      const res = await fetch("/api/v1/cockpit/tokens/history" + (force ? "?force=true" : ""), {
        credentials: "same-origin"
      });
      if (res.ok) {
        cockpitState.tokenHistory = await res.json();
      }
    } catch (_) {
    } finally {
      cockpitState.loadingTokens = false;
      renderCockpitModalInner(modalEl);
    }
  }

  function renderAccountBucketRow(label, bk) {
    if (!bk || typeof bk.remaining_percent !== "number") return "";
    const pct = Math.max(0, Math.min(100, Math.round(bk.remaining_percent)));
    const col = pctColor(pct, false);
    const cd = fmtCountdown(bk.reset_time) || bk.reset_friendly || "";
    const tokHint = bk.est_total_tokens > 0
      ? `${fmtTok(bk.est_remaining_tokens)} / ${fmtTok(bk.est_total_tokens)} tok`
      : "";
    return `
      <div style="display:flex;align-items:center;gap:8px;font-size:12px;font-variant-numeric:tabular-nums;">
        <span style="flex:0 0 64px;color:var(--secondary-foreground,#9d9d9d);">${esc(label)}</span>
        <div style="flex:1 1 auto;height:5px;border-radius:999px;background:var(--secondary,#272727);overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${col};border-radius:999px;"></div>
        </div>
        <b style="flex:0 0 38px;text-align:right;color:${pct <= 15 ? "var(--error,#de5555)" : "var(--foreground,#cccccc)"};">${pct}%</b>
        ${tokHint ? `<span style="flex:0 0 auto;font-size:11px;color:var(--muted-foreground,#6e6e6e);">${esc(tokHint)}</span>` : ""}
        ${cd ? `<span style="flex:0 0 64px;text-align:right;font-size:11px;color:var(--muted-foreground,#6e6e6e);">${esc(cd)}</span>` : ""}
      </div>
    `;
  }

  function renderCockpitModalInner(modal) {
    if (!modal || !modal.isConnected) return;
    const tab = cockpitState.tab;
    const busy = tab === "accounts" ? cockpitState.loadingQuotas : cockpitState.loadingTokens;

    let bodyHtml = "";
    if (tab === "notif") {
      bodyHtml = buildNotificationControlsHtml();
    } else if (tab === "accounts") {
      const q = cockpitState.quotas;
      const allAccs = [];
      if (q && q.current_account) allAccs.push(q.current_account);
      if (q && Array.isArray(q.accounts)) {
        q.accounts.forEach((a) => {
          if (!allAccs.some((x) => x.id === a.id || (x.email && x.email === a.email))) {
            allAccs.push(a);
          }
        });
      }
      if (!allAccs.length) {
        bodyHtml = `<div style="padding:28px;text-align:center;color:var(--muted-foreground,#6e6e6e);">${busy ? esc(T.refreshing) : "—"}</div>`;
      } else {
        bodyHtml = allAccs.map((acc) => {
          const isCur = !!acc.is_current;
          const pace = calcWeeklyPaceBadge(acc.gemini_weekly);
          const dispEmail = maskEmailAddr(acc.email || acc.name || acc.id, cockpitState.maskEmail);
          return `
            <div style="border:1px solid ${isCur ? "var(--primary,#007acc)" : "var(--border,#242424)"};border-radius:10px;padding:12px 14px;background:var(--background,#101010);display:flex;flex-direction:column;gap:9px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:7px;min-width:0;">
                  <b style="font-size:13px;">${esc(dispEmail)}</b>
                  ${acc.subscription_tier ? `<span style="padding:1px 7px;border-radius:6px;font-size:10.5px;font-weight:600;background:var(--secondary,#272727);color:var(--secondary-foreground,#9d9d9d);">${esc(acc.subscription_tier)}</span>` : ""}
                  ${isCur ? `<span style="padding:1px 7px;border-radius:6px;font-size:10.5px;font-weight:600;background:var(--secondary,#272727);color:var(--success,#7aae66);">${esc(T.currentBadge)}</span>` : ""}
                  ${pace ? `<span style="padding:1px 7px;border-radius:6px;font-size:10.5px;background:var(--secondary,#272727);color:${pace.healthy ? "var(--success,#7aae66)" : "var(--warning,#e8975f)"};">${esc(pace.label)}</span>` : ""}
                </div>
                ${!isCur && acc.id ? `
                  <button data-acc-switch="${esc(acc.id)}" data-acc-email="${esc(dispEmail)}" type="button" style="height:26px;padding:0 10px;border-radius:6px;border:1px solid var(--border,#2a2a2a);background:var(--secondary,#272727);color:var(--foreground,#cccccc);font-size:12px;font-weight:500;cursor:pointer;" ${cockpitState.switchingId ? "disabled" : ""}>
                    ${cockpitState.switchingId === acc.id ? esc(T.switching) : esc(T.switchBtn)}
                  </button>
                ` : ""}
              </div>
              <div style="display:flex;flex-direction:column;gap:5px;">
                <div style="font-size:11px;font-weight:600;color:var(--secondary-foreground,#9d9d9d);">Gemini</div>
                ${renderAccountBucketRow(T.w5h, acc.gemini_5h)}
                ${renderAccountBucketRow(T.wWeek, acc.gemini_weekly)}
              </div>
              ${(acc.claude_5h || acc.claude_weekly) ? `
                <div style="display:flex;flex-direction:column;gap:5px;">
                  <div style="font-size:11px;font-weight:600;color:var(--secondary-foreground,#9d9d9d);">Claude / GPT</div>
                  ${renderAccountBucketRow(T.w5h, acc.claude_5h)}
                  ${renderAccountBucketRow(T.wWeek, acc.claude_weekly)}
                </div>
              ` : ""}
            </div>
          `;
        }).join("");
      }
    } else {
      const th = cockpitState.tokenHistory;
      if (!th || !th.summary) {
        bodyHtml = `<div style="padding:28px;text-align:center;color:var(--muted-foreground,#6e6e6e);">${busy ? esc(T.refreshing) : "—"}</div>`;
      } else {
        const s = th.summary;
        const days = Array.isArray(th.daily_matrix) ? th.daily_matrix.slice(-14) : [];
        const maxDay = Math.max(1, ...days.map((d) => Number(d.total || 0)));
        const modelsObj = th.model_summary || {};
        const modelRows = Array.isArray(modelsObj)
          ? modelsObj
          : Object.entries(modelsObj).map(([k, v]) => Object.assign({ model: k }, v));
        modelRows.sort((a, b) => Number(b.total || b.total_tokens || 0) - Number(a.total || a.total_tokens || 0));
        const maxMod = Math.max(1, ...modelRows.map((m) => Number(m.total || m.total_tokens || 0)));

        bodyHtml = `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(156px,1fr));gap:8px;font-variant-numeric:tabular-nums;">
            <div style="padding:10px 12px;border-radius:10px;border:1px solid var(--border,#242424);background:var(--background,#101010);">
              <div style="font-size:11px;color:var(--muted-foreground,#6e6e6e);">${esc(T.kpiToday)}</div>
              <div style="font-size:17px;font-weight:600;margin-top:3px;">${fmtTok(s.today_tokens)}</div>
            </div>
            <div style="padding:10px 12px;border-radius:10px;border:1px solid var(--border,#242424);background:var(--background,#101010);">
              <div style="font-size:11px;color:var(--muted-foreground,#6e6e6e);">${esc(T.kpi7d)}</div>
              <div style="font-size:17px;font-weight:600;margin-top:3px;">${fmtTok(s.last_7d_tokens)}</div>
            </div>
            <div style="padding:10px 12px;border-radius:10px;border:1px solid var(--border,#242424);background:var(--background,#101010);">
              <div style="font-size:11px;color:var(--muted-foreground,#6e6e6e);">${esc(T.kpiMonth)}</div>
              <div style="font-size:17px;font-weight:600;margin-top:3px;">${fmtTok(s.this_month_tokens)} <span style="font-size:11px;font-weight:400;color:var(--muted-foreground,#6e6e6e);">(${fmtNum(s.total_steps)})</span></div>
            </div>
            <div style="padding:10px 12px;border-radius:10px;border:1px solid var(--border,#242424);background:var(--background,#101010);">
              <div style="font-size:11px;color:var(--muted-foreground,#6e6e6e);">${esc(T.kpiValue)}</div>
              <div style="font-size:17px;font-weight:600;color:var(--success,#7aae66);margin-top:3px;">$${Number(s.estimated_cost_usd || 0).toFixed(2)} ${s.monthly_roi_multiple ? `<span style="font-size:11px;font-weight:500;">(${Number(s.monthly_roi_multiple).toFixed(1)}x)</span>` : ""}</div>
            </div>
          </div>
          ${days.length ? `
            <div style="padding:12px 14px;border-radius:10px;border:1px solid var(--border,#242424);background:var(--background,#101010);display:flex;flex-direction:column;gap:10px;">
              <div style="font-weight:600;font-size:12px;color:var(--secondary-foreground,#9d9d9d);">${esc(T.dailyChart)}</div>
              <div style="height:112px;display:flex;align-items:flex-end;gap:6px;padding-top:10px;">
                ${days.map((d) => {
                  const hPct = Math.max(4, Math.round((Number(d.total || 0) / maxDay) * 100));
                  const shortDate = String(d.date || "").slice(5);
                  const tip = `${d.date}: ${fmtTok(d.total)} tok · $${Number(d.cost_usd || 0).toFixed(2)}`;
                  return `
                    <div title="${esc(tip)}" style="flex:1 1 0;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;">
                      <div style="width:100%;max-width:26px;height:${hPct}%;border-radius:4px 4px 2px 2px;background:var(--primary,#007acc);opacity:0.85;"></div>
                      <span style="font-size:9.5px;color:var(--muted-foreground,#6e6e6e);white-space:nowrap;">${esc(shortDate)}</span>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          ` : ""}
          ${modelRows.length ? `
            <div style="padding:12px 14px;border-radius:10px;border:1px solid var(--border,#242424);background:var(--background,#101010);display:flex;flex-direction:column;gap:8px;">
              <div style="font-weight:600;font-size:12px;color:var(--secondary-foreground,#9d9d9d);">${esc(T.modelRank)}</div>
              ${modelRows.slice(0, 10).map((m) => {
                const tot = Number(m.total || m.total_tokens || 0);
                const wPct = Math.max(2, Math.round((tot / maxMod) * 100));
                const usd = m.cost_usd != null ? `$${Number(m.cost_usd).toFixed(2)}` : "";
                return `
                  <div style="display:flex;flex-direction:column;gap:3px;font-size:12px;">
                    <div style="display:flex;justify-content:space-between;gap:8px;">
                      <span style="font-weight:500;">${esc(m.model || m.name || "Model")}</span>
                      <span style="color:var(--secondary-foreground,#9d9d9d);font-variant-numeric:tabular-nums;"><b style="color:var(--foreground,#cccccc);">${fmtTok(tot)}</b>${usd ? ` · ${esc(usd)}` : ""}</span>
                    </div>
                    <div style="height:4px;border-radius:999px;background:var(--secondary,#272727);overflow:hidden;">
                      <div style="height:100%;width:${wPct}%;background:var(--chart-1,#60a5fa);border-radius:999px;"></div>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          ` : ""}
        `;
      }
    }

    modal.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid var(--border,#242424);">
        <span style="font-weight:600;font-size:14px;">${esc(T.cockpitTitle)}</span>
        <div style="display:inline-flex;align-items:center;gap:8px;">
          ${tab === "accounts" ? `
            <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--secondary-foreground,#9d9d9d);cursor:pointer;">
              <input data-ck-mask type="checkbox" ${cockpitState.maskEmail ? "checked" : ""} />
              <span>${esc(T.maskEmail)}</span>
            </label>
          ` : ""}
          ${tab !== "notif" ? `
            <button data-ck-refresh type="button" class="mgy-ghost-sm" style="height:26px;padding:0 9px;" ${busy ? "disabled" : ""}>
              ${ICONS.refresh}<span>${busy ? esc(T.refreshing) : esc(T.refresh)}</span>
            </button>
          ` : ""}
          <button data-ck-close type="button" style="background:transparent;border:none;color:var(--secondary-foreground,#9d9d9d);cursor:pointer;padding:2px;display:inline-flex;">${ICONS.close}</button>
        </div>
      </div>
      <div style="display:flex;gap:4px;padding:6px 16px 0;border-bottom:1px solid var(--border,#242424);">
        <button data-ck-tab="accounts" type="button" style="background:transparent;border:none;border-bottom:2px solid ${tab === "accounts" ? "var(--primary,#007acc)" : "transparent"};color:${tab === "accounts" ? "var(--foreground,#cccccc)" : "var(--secondary-foreground,#9d9d9d)"};padding:7px 11px;font-size:12.5px;font-weight:500;cursor:pointer;">${esc(T.tabAccounts)}</button>
        <button data-ck-tab="tokens" type="button" style="background:transparent;border:none;border-bottom:2px solid ${tab === "tokens" ? "var(--primary,#007acc)" : "transparent"};color:${tab === "tokens" ? "var(--foreground,#cccccc)" : "var(--secondary-foreground,#9d9d9d)"};padding:7px 11px;font-size:12.5px;font-weight:500;cursor:pointer;">${esc(T.tabTokens)}</button>
        <button data-ck-tab="notif" type="button" style="background:transparent;border:none;border-bottom:2px solid ${tab === "notif" ? "var(--primary,#007acc)" : "transparent"};color:${tab === "notif" ? "var(--foreground,#cccccc)" : "var(--secondary-foreground,#9d9d9d)"};padding:7px 11px;font-size:12.5px;font-weight:500;cursor:pointer;">${esc(T.tabNotif)}</button>
      </div>
      <div data-ck-body style="padding:14px 16px;overflow-y:auto;flex:1 1 auto;display:flex;flex-direction:column;gap:10px;">
        ${bodyHtml}
      </div>
    `;

    modal.querySelector("[data-ck-close]").addEventListener("click", () => {
      const bd = document.getElementById("mgy-pt-backdrop");
      if (bd) bd.remove();
    });
    const refBtn = modal.querySelector("[data-ck-refresh]");
    if (refBtn) {
      refBtn.addEventListener("click", () => {
        if (tab === "accounts") loadCockpitQuotas(true, modal);
        else loadTokenHistory(true, modal);
      });
    }
    const maskCb = modal.querySelector("[data-ck-mask]");
    if (maskCb) {
      maskCb.addEventListener("change", () => {
        cockpitState.maskEmail = maskCb.checked;
        try { localStorage.setItem("mgy_cockpit_mask_email", maskCb.checked ? "1" : "0"); } catch (_) {}
        renderCockpitModalInner(modal);
      });
    }
    modal.querySelectorAll("[data-ck-tab]").forEach((b) => {
      b.addEventListener("click", () => {
        cockpitState.tab = b.getAttribute("data-ck-tab");
        renderCockpitModalInner(modal);
      });
    });
    if (tab === "notif") {
      bindNotificationControlEvents(modal.querySelector("[data-ck-body]"), () => renderCockpitModalInner(modal));
    }
    modal.querySelectorAll("[data-acc-switch]").forEach((b) => {
      b.addEventListener("click", async () => {
        const id = b.getAttribute("data-acc-switch");
        const em = b.getAttribute("data-acc-email");
        if (!id || !window.confirm(T.switchConfirm(em))) return;
        cockpitState.switchingId = id;
        renderCockpitModalInner(modal);
        try {
          const res = await fetch("/api/v1/cockpit/switch", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ account_id: id })
          });
          if (res.ok) {
            await loadCockpitQuotas(false, modal);
            if (window.__mgyRefreshSidebarQuota) window.__mgyRefreshSidebarQuota();
          }
        } catch (_) {
        } finally {
          cockpitState.switchingId = "";
          renderCockpitModalInner(modal);
        }
      });
    });
  }

  // ---- Real-Time Events WebSocket (/gateway/events) ----
  // Authoritative task alerts ("done" | "action" | "error") are emitted by the Go server's
  // notifier.Watcher (which tracks background tasks, subagents, transitional messages, and dedup)
  // rather than naive client-side status diffing.

  let eventsWs = null;
  let metaRefreshTimer = null;

  function scheduleActiveMetaRefresh() {
    if (metaRefreshTimer || !getActiveCascadeId()) return;
    metaRefreshTimer = setTimeout(() => {
      metaRefreshTimer = null;
      if (getActiveCascadeId()) fetchActiveSessionMeta(false);
    }, 600);
  }

  function stripPushEmojiPrefix(s) {
    return String(s || "").replace(/^[^\w\u4e00-\u9fff\u3040-\u30ff\[【(（]+/u, "").trim();
  }

  function connectEventsSocket() {
    if (eventsWs && (eventsWs.readyState === WebSocket.OPEN || eventsWs.readyState === WebSocket.CONNECTING)) return;
    try {
      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${proto}//${location.host}/gateway/events`);
      eventsWs = ws;
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (!msg) return;
          if (msg.type === "alert" && msg.alert && msg.alert.kind) {
            const body = stripPushEmojiPrefix(msg.alert.body || msg.alert.title || "");
            dispatchConversationNotification(msg.alert.kind, body, msg.alert.cascadeId || "", false);
          } else if (msg.type === "hello" || msg.type === "changed") {
            scheduleActiveMetaRefresh();
          }
        } catch (_) {}
      };
      ws.onclose = () => {
        eventsWs = null;
        setTimeout(connectEventsSocket, 5000);
      };
      ws.onerror = () => {
        try { ws.close(); } catch (_) {}
      };
    } catch (_) {
      setTimeout(connectEventsSocket, 8000);
    }
  }

  // ---- Mount Clean Monochrome Sidebar Quota Action ----

  function mountSidebarButtons() {
    const qHdr = document.querySelector("#mgy-desktop-quota-card > div:first-child");
    const qRefresh = document.getElementById("mgy-desktop-quota-refresh");
    const qBody = document.getElementById("mgy-desktop-quota-body");

    if (qHdr && qRefresh && !document.getElementById("mgy-desktop-cockpit-btn")) {
      const ckBtn = document.createElement("button");
      ckBtn.id = "mgy-desktop-cockpit-btn";
      ckBtn.type = "button";
      ckBtn.title = T.cockpitTitle;
      ckBtn.style.cssText = "flex:0 0 auto;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;background:transparent;border:none;color:var(--secondary-foreground,inherit);opacity:0.78;cursor:pointer;padding:0;border-radius:6px;line-height:1;transition:background 120ms ease,color 120ms ease,opacity 120ms ease;";
      ckBtn.innerHTML = ICONS.chart;
      ckBtn.addEventListener("mouseenter", () => {
        ckBtn.style.opacity = "1";
        ckBtn.style.color = "var(--foreground,inherit)";
        ckBtn.style.background = "var(--secondary,rgba(148,163,184,0.14))";
      });
      ckBtn.addEventListener("mouseleave", () => {
        ckBtn.style.opacity = "0.78";
        ckBtn.style.color = "var(--secondary-foreground,inherit)";
        ckBtn.style.background = "transparent";
      });
      ckBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openCockpitModal("accounts");
      });
      qHdr.insertBefore(ckBtn, qRefresh);
    }

    if (qBody && !qBody.getAttribute("data-mgy-ck-click")) {
      qBody.setAttribute("data-mgy-ck-click", "1");
      qBody.style.cursor = "pointer";
      qBody.title = T.cockpitTitle;
      qBody.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openCockpitModal("accounts");
      });
    }
  }

  // ---- Boot & Lifecycle ----

  let lastPath = "";
  let domSyncScheduled = false;

  function onDomActivity() {
    if (domSyncScheduled) return;
    domSyncScheduled = true;
    requestAnimationFrame(() => {
      domSyncScheduled = false;
      mountSidebarButtons();
      mountInNativeNotificationsSettings();
      mountInNativeGeneralSettings();
      if (location.pathname !== lastPath) {
        lastPath = location.pathname;
        fetchActiveSessionMeta(true);
      } else {
        updateVisibleTurnFromDOM();
        syncConversationWidgets();
      }
    });
  }

  function boot() {
    ensureStyles();
    mountSidebarButtons();
    mountInNativeNotificationsSettings();
    lastPath = location.pathname;
    fetchActiveSessionMeta(true);
    pullFileLimitsFromGateway();
    connectEventsSocket();

    window.addEventListener("mgy-ai-prefs-updated", () => {
      sessionState.etag = "";
      sessionState.chaptersForKey = "";
      sessionState.dismissedSugKey = "";
      fetchActiveSessionMeta(true);
      if (sessionState.outlineOpen) maybeFetchChapters();
    });

    window.addEventListener("resize", () => {
      if (sessionState.outlineOpen) renderOutlinePopover();
      if (sessionState.ctxPopoverOpen) renderContextPopover();
    }, { passive: true });

    document.addEventListener("click", (ev) => {
      const t = ev.target;
      if (sessionState.ctxPopoverOpen && t && !t.closest("#mgy-ctx-popover") && !t.closest("#mgy-composer-ctx-btn")) {
        sessionState.ctxPopoverOpen = false;
        renderComposerContextButton();
        renderContextPopover();
      }
      if (sessionState.outlineOpen && t && !t.closest("#mgy-outline-popover") && !t.closest("#mgy-tb-outline")) {
        sessionState.outlineOpen = false;
        renderTitlebarTurnNav();
        renderOutlinePopover();
      }
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        if (sessionState.ctxPopoverOpen) {
          sessionState.ctxPopoverOpen = false;
          renderComposerContextButton();
          renderContextPopover();
        }
        if (sessionState.outlineOpen) {
          sessionState.outlineOpen = false;
          renderTitlebarTurnNav();
          renderOutlinePopover();
        }
        const bd = document.getElementById("mgy-pt-backdrop");
        if (bd) bd.remove();
      }
    });

    const unlockAudio = () => {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx && !audioCtx) audioCtx = new Ctx();
        if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      } catch (_) {}
      document.removeEventListener("pointerdown", unlockAudio);
    };
    document.addEventListener("pointerdown", unlockAudio, { passive: true });

    const obs = new MutationObserver((mutations) => {
      let sawExternal = false;
      for (let i = 0; i < mutations.length; i++) {
        const t = mutations[i].target;
        if (t && t.nodeType === 1 && t.closest && t.closest('[data-mgy-ai-ui="1"]')) continue;
        sawExternal = true;
        break;
      }
      if (!sawExternal) return;
      // Mount the composer context skeleton synchronously before browser paint so the permission menu never jumps
      if (!document.getElementById("mgy-composer-ctx-btn") && getActiveCascadeId()) {
        renderComposerContextButton();
      }
      onDomActivity();
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });

    setInterval(() => {
      if (document.visibilityState === "visible" && getActiveCascadeId()) {
        fetchActiveSessionMeta(false);
      }
    }, 8000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
