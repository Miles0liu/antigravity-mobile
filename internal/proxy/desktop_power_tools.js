(() => {
  if (window.__MGY_DESKTOP_POWER_TOOLS_LOADED__) return;
  window.__MGY_DESKTOP_POWER_TOOLS_LOADED__ = true;

  const UI_LANG = String(window.__MGY_DESKTOP_LANG__ || "zh").toLowerCase();
  const IS_EN = UI_LANG === "en";
  const IS_JA = UI_LANG === "ja";
  const IS_ZH_HANT = UI_LANG === "zh-hant";

  const T = IS_EN ? {
    turnFmt: (cur, tot) => `Turn ${cur}/${tot}`,
    outlineTitle: "Conversation Outline",
    filterPh: "Filter prompts or chapters...",
    jumpTop: "Top",
    jumpBottom: "Bottom",
    prevTurn: "Previous turn",
    nextTurn: "Next turn / Bottom",
    toolsUnit: (n) => `${n} tools`,
    noTurns: "No turns yet",
    ctxTitle: "Context Window & Token Details",
    ctxUsed: "Context Window",
    ctxCompacted: (n) => `Compacted${n > 1 ? " ×" + n : ""}`,
    turnIn: "Last Input",
    turnOut: "Last Output",
    turnCache: "Cache Read",
    turnThink: "Thinking",
    sessTotal: "Session Total",
    sessSteps: "Total Steps",
    cacheHit: "Cache Hit Rate",
    genSpeed: "Gen Speed",
    estCost: "Est. API Value",
    composition: "Context Composition",
    topSteps: "Top Token-Heavy Steps (click to jump)",
    compactBtn: "Insert /compact to free context",
    cockpitTitle: "Accounts, Quotas & Token Analytics",
    tabAccounts: "Accounts & Quotas",
    tabTokens: "Token History & ROI",
    refresh: "Refresh",
    refreshing: "Refreshing...",
    maskEmail: "Mask emails",
    currentBadge: "Active",
    switchBtn: "Switch to this account",
    switching: "Switching...",
    switchConfirm: (em) => `Switch active Antigravity account to ${em}?`,
    paceOk: "Healthy pace",
    paceFast: "Burning fast",
    w5h: "5-Hour",
    wWeek: "Weekly",
    kpiToday: "Today",
    kpi7d: "Last 7 Days",
    kpiMonth: "This Month",
    kpiValue: "Est. API Value",
    dailyChart: "Daily Token Trend (Last 14 Days)",
    modelRank: "Usage by Model",
    nextSugLabel: "Suggested follow-ups",
    editTip: "Insert into input to edit",
    dismissTip: "Dismiss suggestions",
    notifTitle: "Desktop Notifications",
    notifEnable: "Task completion & approval alerts",
    notifSound: "Sound chime (works on LAN HTTP)",
    notifSysPerm: "System Notification Permission",
    notifGrantBtn: "Grant Permission",
    notifTestBtn: "Send Test Alert",
    notifGranted: "Granted",
    notifDenied: "Blocked by browser",
    notifInsecure: "LAN HTTP mode (using sound + tab blink + banner)",
    notifDoneTitle: "Task Completed",
    notifActionTitle: "Approval / Input Required",
    notifErrorTitle: "Task Stopped with Error",
    notifClickView: "Click to open conversation",
    notifTestBody: "Notifications, chime, and banner are working!"
  } : IS_JA ? {
    turnFmt: (cur, tot) => `${cur}/${tot} ターン`,
    outlineTitle: "会話アウトライン",
    filterPh: "プロンプトや章を検索...",
    jumpTop: "先頭へ",
    jumpBottom: "最新へ",
    prevTurn: "前のターン",
    nextTurn: "次のターン / 最新へ",
    toolsUnit: (n) => `ツール ${n}`,
    noTurns: "まだターンがありません",
    ctxTitle: "コンテキストとトークン詳細",
    ctxUsed: "コンテキスト使用量",
    ctxCompacted: (n) => `圧縮済み${n > 1 ? " ×" + n : ""}`,
    turnIn: "直近入力",
    turnOut: "直近出力",
    turnCache: "キャッシュ読取",
    turnThink: "思考トークン",
    sessTotal: "セッション累計",
    sessSteps: "総ステップ数",
    cacheHit: "キャッシュ効率",
    genSpeed: "生成速度",
    estCost: "API 換算価値",
    composition: "コンテキスト内訳",
    topSteps: "トークン消費上位ステップ",
    compactBtn: "/compact を入力して圧縮",
    cockpitTitle: "アカウント枠 & トークン統計",
    tabAccounts: "アカウントと残枠",
    tabTokens: "トークン履歴 & ROI",
    refresh: "更新",
    refreshing: "更新中...",
    maskEmail: "メールを隠す",
    currentBadge: "使用中",
    switchBtn: "このアカウントに切替",
    switching: "切替中...",
    switchConfirm: (em) => `${em} に切り替えますか？`,
    paceOk: "ペース良好",
    paceFast: "消費やや速め",
    w5h: "5時間枠",
    wWeek: "週間枠",
    kpiToday: "今日",
    kpi7d: "直近7日",
    kpiMonth: "今月",
    kpiValue: "API 換算価値",
    dailyChart: "日別トークン推移（直近14日）",
    modelRank: "モデル別内訳",
    nextSugLabel: "次のプロンプト提案",
    editTip: "入力欄に挿入して編集",
    dismissTip: "閉じる",
    notifTitle: "ブラウザ通知設定",
    notifEnable: "完了・承認待ち通知を有効化",
    notifSound: "通知音（LAN HTTP でも動作）",
    notifSysPerm: "OS システム通知権限",
    notifGrantBtn: "権限を許可",
    notifTestBtn: "テスト通知",
    notifGranted: "許可済み",
    notifDenied: "ブロック中",
    notifInsecure: "LAN HTTP モード（通知音＋タブ点滅＋バナーで通知）",
    notifDoneTitle: "タスク完了",
    notifActionTitle: "承認・入力待ち",
    notifErrorTitle: "エラー発生",
    notifClickView: "クリックして開く",
    notifTestBody: "ブラウザ通知・効果音・バナーは正常に動作しています！"
  } : IS_ZH_HANT ? {
    turnFmt: (cur, tot) => `第 ${cur}/${tot} 輪`,
    outlineTitle: "對話大綱導軌",
    filterPh: "搜尋提問或章節...",
    jumpTop: "頂部",
    jumpBottom: "最新底部",
    prevTurn: "上一輪提問",
    nextTurn: "下一輪 / 直達底部",
    toolsUnit: (n) => `${n} 次工具`,
    noTurns: "暫無對話輪次",
    ctxTitle: "上下文視窗與 Token 詳情",
    ctxUsed: "目前上下文佔用",
    ctxCompacted: (n) => `已壓縮${n > 1 ? " ×" + n : ""}`,
    turnIn: "本輪輸入",
    turnOut: "本輪輸出",
    turnCache: "快取讀取",
    turnThink: "思考消耗",
    sessTotal: "會話累計 Token",
    sessSteps: "累計步驟",
    cacheHit: "快取命中率",
    genSpeed: "生成速度",
    estCost: "折算 API 價值",
    composition: "上下文構成佔比",
    topSteps: "高消耗步驟 Top 3（點擊定位）",
    compactBtn: "填入 /compact 壓縮上下文",
    cockpitTitle: "多帳號額度與 Token 消耗看板",
    tabAccounts: "多帳號配額與切號",
    tabTokens: "Token 歷史與價值統計",
    refresh: "重新整理",
    refreshing: "整理中...",
    maskEmail: "隱藏信箱",
    currentBadge: "目前生效",
    switchBtn: "切換至此帳號",
    switching: "切換中...",
    switchConfirm: (em) => `確定將目前生效帳號切換為 ${em} 嗎？`,
    paceOk: "進度健康",
    paceFast: "消耗偏快",
    w5h: "5小時",
    wWeek: "每週",
    kpiToday: "今日消耗",
    kpi7d: "近 7 日消耗",
    kpiMonth: "本月累計",
    kpiValue: "折算 API 價值",
    dailyChart: "近 14 日 Token 消耗趨勢",
    modelRank: "按模型消耗分佈",
    nextSugLabel: "推薦追問",
    editTip: "填入輸入框微調",
    dismissTip: "收起建議",
    notifTitle: "瀏覽器離桌提醒",
    notifEnable: "任務完成與待審批提醒",
    notifSound: "清脆提示音（支援區網 HTTP）",
    notifSysPerm: "系統桌面通知權限",
    notifGrantBtn: "授權系統通知",
    notifTestBtn: "發送測試提醒",
    notifGranted: "已授權",
    notifDenied: "已被瀏覽器封鎖",
    notifInsecure: "區網 HTTP 模式（自動啟用提示音 + 標題閃爍 + 橫幅）",
    notifDoneTitle: "任務已完成",
    notifActionTitle: "等待您的審批 / 輸入",
    notifErrorTitle: "任務執行出錯",
    notifClickView: "點擊跳轉查看",
    notifTestBody: "提示音、標題閃爍與橫幅通知運作正常！"
  } : {
    turnFmt: (cur, tot) => `第 ${cur}/${tot} 轮`,
    outlineTitle: "对话大纲与轮次导轨",
    filterPh: "搜索提问内容或章节...",
    jumpTop: "回到顶部",
    jumpBottom: "直达底部",
    prevTurn: "上一轮提问",
    nextTurn: "下一轮提问 / 直达底部",
    toolsUnit: (n) => `${n} 次工具`,
    noTurns: "暂无对话轮次",
    ctxTitle: "单对话上下文窗口与 Token 详情",
    ctxUsed: "当前上下文窗口占用",
    ctxCompacted: (n) => `已压缩${n > 1 ? " ×" + n : ""}`,
    turnIn: "本轮输入",
    turnOut: "本轮输出",
    turnCache: "缓存命中读取",
    turnThink: "思考 Token",
    sessTotal: "会话累计总计",
    sessSteps: "累计总步数",
    cacheHit: "缓存命中率",
    genSpeed: "生成速度",
    estCost: "折算 API 价值",
    composition: "上下文构成占比",
    topSteps: "高消耗步骤 Top 3（点击跳转）",
    compactBtn: "⚡ 填入 /compact 压缩释放上下文",
    cockpitTitle: "多账号配额与 Token 历史消耗看板",
    tabAccounts: "多账号配额与切号",
    tabTokens: "Token 历史与价值统计",
    refresh: "刷新",
    refreshing: "刷新中...",
    maskEmail: "隐藏邮箱",
    currentBadge: "当前生效",
    switchBtn: "切换至此账号",
    switching: "切换中...",
    switchConfirm: (em) => `确定将当前 Antigravity 账号切换为 ${em} 吗？`,
    paceOk: "节奏健康",
    paceFast: "消耗偏快",
    w5h: "5小时额度",
    wWeek: "每周额度",
    kpiToday: "今日消耗",
    kpi7d: "近 7 日消耗",
    kpiMonth: "本月累计",
    kpiValue: "折算 API 价值",
    dailyChart: "近 14 日每日 Token 趋势",
    modelRank: "各模型消耗明细与占比",
    nextSugLabel: "下一步推荐追问",
    editTip: "填入输入框微调",
    dismissTip: "收起本轮建议",
    notifTitle: "浏览器完成与审批提醒",
    notifEnable: "开启任务完成与待审批通知",
    notifSound: "播放提示音（局域网 HTTP 同样生效）",
    notifSysPerm: "系统通知中心权限",
    notifGrantBtn: "授权系统通知",
    notifTestBtn: "发送测试提醒",
    notifGranted: "已开启系统通知",
    notifDenied: "浏览器已拦截权限",
    notifInsecure: "当前为局域网 HTTP（已自动启用提示音 + 标签闪烁 + 页内横幅）",
    notifDoneTitle: "任务已完成",
    notifActionTitle: "等待您的审批 / 输入",
    notifErrorTitle: "任务执行出错",
    notifClickView: "点击跳转至该对话",
    notifTestBody: "提示音、标签页闪烁与通知横幅均工作正常！"
  };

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

  function isDark() {
    if (document.documentElement.classList.contains("dark")) return true;
    const cs = getComputedStyle(document.body).backgroundColor || "";
    const m = cs.match(/\d+/g);
    if (m && m.length >= 3) return (Number(m[0]) + Number(m[1]) + Number(m[2])) / 3 < 128;
    return true;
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
      if (pct >= 85) return "#ef4444";
      if (pct >= 60) return "#f59e0b";
      return "#10b981";
    }
    if (pct <= 15) return "#ef4444";
    if (pct < 40) return "#f59e0b";
    return "#22c55e";
  }

  // ---- Styles ----

  function ensureStyles() {
    if (document.getElementById("mgy-power-tools-css")) return;
    const st = document.createElement("style");
    st.id = "mgy-power-tools-css";
    st.textContent = `
      #mgy-chat-top-hud {
        position: absolute; top: 10px; right: 16px; z-index: 38;
        display: inline-flex; align-items: center; gap: 6px;
        pointer-events: auto; user-select: none;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .mgy-hud-pill {
        display: inline-flex; align-items: center; gap: 5px;
        height: 27px; padding: 0 10px; border-radius: 999px;
        font-size: 11.5px; font-weight: 600; font-variant-numeric: tabular-nums;
        cursor: pointer; border: 1px solid rgba(148,163,184,0.24);
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        transition: transform 120ms ease, border-color 120ms ease, background 120ms ease;
        box-shadow: 0 2px 10px rgba(0,0,0,0.16);
      }
      .dark .mgy-hud-pill, body .mgy-hud-pill {
        background: rgba(24,24,27,0.82); color: #e4e4e7;
      }
      html:not(.dark) .mgy-hud-pill {
        background: rgba(255,255,255,0.88); color: #18181b;
      }
      .mgy-hud-pill:hover { border-color: rgba(96,165,250,0.55); transform: translateY(-0.5px); }
      #mgy-jump-stepper {
        position: absolute; right: 16px; bottom: 18px; z-index: 37;
        display: flex; flex-direction: column; gap: 6px;
        pointer-events: auto; user-select: none;
      }
      .mgy-step-btn {
        width: 32px; height: 32px; border-radius: 999px;
        display: flex; align-items: center; justify-content: center;
        border: 1px solid rgba(148,163,184,0.25); cursor: pointer;
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        transition: opacity 140ms ease, transform 120ms ease, border-color 120ms ease;
      }
      .dark .mgy-step-btn, body .mgy-step-btn { background: rgba(24,24,27,0.84); color: #e4e4e7; }
      html:not(.dark) .mgy-step-btn { background: rgba(255,255,255,0.9); color: #18181b; }
      .mgy-step-btn:hover:not(:disabled) { border-color: #60a5fa; transform: scale(1.05); }
      .mgy-step-btn:disabled { opacity: 0.32; cursor: default; }
      #mgy-ctx-popover {
        position: absolute; top: 44px; right: 16px; z-index: 45;
        width: 336px; max-width: calc(100vw - 32px);
        border-radius: 13px; padding: 13px 14px;
        border: 1px solid rgba(148,163,184,0.24);
        box-shadow: 0 18px 48px rgba(0,0,0,0.42);
        backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
        font-size: 12px; display: none; flex-direction: column; gap: 10px;
      }
      .dark #mgy-ctx-popover, body #mgy-ctx-popover { background: rgba(24,24,27,0.96); color: #f4f4f5; }
      html:not(.dark) #mgy-ctx-popover { background: rgba(255,255,255,0.98); color: #18181b; }
      #mgy-outline-drawer {
        position: absolute; top: 0; right: 0; bottom: 0; z-index: 46;
        width: 340px; max-width: 88%;
        border-left: 1px solid rgba(148,163,184,0.22);
        box-shadow: -14px 0 40px rgba(0,0,0,0.35);
        backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
        display: none; flex-direction: column;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .dark #mgy-outline-drawer, body #mgy-outline-drawer { background: rgba(20,20,23,0.97); color: #f4f4f5; }
      html:not(.dark) #mgy-outline-drawer { background: rgba(255,255,255,0.98); color: #18181b; }
      .mgy-turn-item {
        padding: 8px 11px; border-radius: 9px; cursor: pointer;
        border: 1px solid transparent; display: flex; flex-direction: column; gap: 4px;
        transition: background 120ms ease, border-color 120ms ease;
      }
      .mgy-turn-item:hover { background: rgba(148,163,184,0.11); }
      .mgy-turn-item.active {
        background: rgba(59,130,246,0.13); border-color: rgba(59,130,246,0.42);
      }
      #mgy-next-prompt-bar {
        width: 100%; max-width: 48rem; margin: 0 auto 6px auto;
        display: none; align-items: center; gap: 6px; flex-wrap: wrap;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .mgy-sug-chip {
        display: inline-flex; align-items: center; max-width: 100%;
        border-radius: 999px; border: 1px solid rgba(99,102,241,0.32);
        background: rgba(99,102,241,0.09); color: inherit;
        font-size: 12px; line-height: 1.3; overflow: hidden;
        transition: background 120ms ease, border-color 120ms ease;
      }
      .mgy-sug-chip:hover { background: rgba(99,102,241,0.17); border-color: rgba(99,102,241,0.55); }
      #mgy-pt-backdrop {
        position: fixed; inset: 0; z-index: 99992;
        background: rgba(0,0,0,0.58); backdrop-filter: blur(4px);
        display: flex; align-items: center; justify-content: center; padding: 16px;
      }
      #mgy-pt-modal {
        width: min(820px, 96vw); max-height: 88vh; border-radius: 14px;
        display: flex; flex-direction: column; overflow: hidden;
        box-shadow: 0 24px 64px rgba(0,0,0,0.48);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 13px;
      }
      #mgy-pt-modal.dark { background: #18181b; color: #f4f4f5; border: 1px solid rgba(255,255,255,0.12); }
      #mgy-pt-modal.light { background: #ffffff; color: #18181b; border: 1px solid rgba(0,0,0,0.12); }
      #mgy-toast-stack {
        position: fixed; top: 14px; right: 16px; z-index: 99995;
        display: flex; flex-direction: column; gap: 8px; pointer-events: none;
      }
      .mgy-notif-toast {
        pointer-events: auto; cursor: pointer;
        min-width: 260px; max-width: 360px; padding: 10px 13px; border-radius: 11px;
        background: rgba(24,24,27,0.95); color: #f4f4f5;
        border: 1px solid rgba(96,165,250,0.4);
        box-shadow: 0 12px 32px rgba(0,0,0,0.4);
        display: flex; align-items: flex-start; gap: 9px; font-size: 12.5px;
      }
    `;
    document.head.appendChild(st);
  }

  // ---- Lexical Composer Helpers ----

  function findComposerEditor() {
    const comp = document.querySelector('[data-testid="chat-composer"]');
    if (!comp) return null;
    return comp.querySelector('[contenteditable="true"]');
  }

  function fillComposerText(text, autoSend) {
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
        const sendBtn = document.querySelector('[data-testid="chat-composer-send"]');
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
    status: "",
    title: "",
    turnOutline: [],
    chapters: null, // [{startStepIndex, endStepIndex, title}]
    chaptersForKey: "",
    contextMeter: null,
    suggestedResponses: [],
    dismissedSugKey: "",
    currentTurnIdx: 1,
    totalTurns: 0,
    atTop: true,
    atBottom: true,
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
        sessionState.turnOutline = [];
        sessionState.contextMeter = null;
        sessionState.suggestedResponses = [];
        renderChatHUD();
        renderNextPromptBar();
      }
      return;
    }
    const switched = cid !== sessionState.cascadeId;
    if (switched) {
      sessionState.cascadeId = cid;
      sessionState.turnOutline = [];
      sessionState.chapters = null;
      sessionState.chaptersForKey = "";
      sessionState.contextMeter = null;
      sessionState.suggestedResponses = [];
      sessionState.ctxPopoverOpen = false;
      sessionState.etag = "";
      updateVisibleTurnFromDOM();
      renderChatHUD();
      renderNextPromptBar();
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
        sessionState.lastFetchedAt = Date.now();
        return;
      }
      if (!res.ok) return;
      const et = res.headers.get("ETag") || "";
      const data = await res.json();
      if (getActiveCascadeId() !== cid) return;
      sessionState.etag = et;
      sessionState.lastFetchedAt = Date.now();
      sessionState.status = data.status || "";
      sessionState.title = data.title || "";
      sessionState.turnOutline = Array.isArray(data.turnOutline) ? data.turnOutline : [];
      sessionState.contextMeter = data.contextMeter || null;
      sessionState.suggestedResponses = Array.isArray(data.suggestedResponses) ? data.suggestedResponses : [];
      updateVisibleTurnFromDOM();
      renderChatHUD();
      renderNextPromptBar();
      if (sessionState.outlineOpen) {
        maybeFetchChapters();
        renderOutlineDrawer();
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

    // Group into ~4-turn chapter ranges if server hasn't returned explicit ranges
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
        if (sessionState.outlineOpen) renderOutlineDrawer();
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
    const stepList = h.querySelector("[data-step-list]");
    let el = stepList ? stepList.parentElement : null;
    while (el && el !== h) {
      const oy = getComputedStyle(el).overflowY;
      if (oy === "auto" || oy === "scroll" || el.scrollHeight > el.clientHeight + 20) {
        return el;
      }
      el = el.parentElement;
    }
    const candidates = h.querySelectorAll("div");
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      if (c.closest('[data-mgy-ai-ui="1"]')) continue;
      const oy = getComputedStyle(c).overflowY;
      if ((oy === "auto" || oy === "scroll") && c.clientHeight > 120) return c;
    }
    return null;
  }

  function getDomUserMessages(host) {
    const h = host || findChatOverlayHost() || document;
    return Array.from(h.querySelectorAll('[data-testid="user-message"]'));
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
      sessionState.atTop = vp.scrollTop <= 24;
      sessionState.atBottom = (vp.scrollHeight - vp.scrollTop - vp.clientHeight) <= 48;
    }

    if (!total) {
      sessionState.currentTurnIdx = 0;
      return;
    }
    if (!domMsgs.length) {
      sessionState.currentTurnIdx = total;
      return;
    }

    const vpRect = vp ? vp.getBoundingClientRect() : host.getBoundingClientRect();
    const probeY = vpRect.top + Math.min(180, vpRect.height * 0.32);
    let chosenEl = domMsgs[0];
    for (let i = 0; i < domMsgs.length; i++) {
      const r = domMsgs[i].getBoundingClientRect();
      if (r.top <= probeY) {
        chosenEl = domMsgs[i];
      } else {
        break;
      }
    }

    const stepAttr = Number(chosenEl.getAttribute("data-step-index"));
    if (outline.length > 0 && Number.isFinite(stepAttr) && stepAttr >= 0) {
      let best = outline[0].turnIndex || 1;
      for (let i = 0; i < outline.length; i++) {
        const st = outline[i].startStepIndex;
        if (st != null && st <= stepAttr) {
          best = outline[i].turnIndex || (i + 1);
        }
      }
      sessionState.currentTurnIdx = best;
    } else {
      const domIdx = domMsgs.indexOf(chosenEl);
      const offset = Math.max(0, total - domMsgs.length);
      sessionState.currentTurnIdx = offset + domIdx + 1;
    }
  }

  async function jumpToTurn(turnNumber) {
    const host = findChatOverlayHost();
    if (!host) return;
    const vp = findChatScrollViewport(host);
    const outline = sessionState.turnOutline;
    const targetOutline = outline.find((t) => t.turnIndex === turnNumber) || outline[turnNumber - 1];
    const targetStep = targetOutline && targetOutline.startStepIndex != null ? targetOutline.startStepIndex : null;

    const tryFindTargetEl = () => {
      const domMsgs = getDomUserMessages(host);
      if (targetStep != null) {
        const exact = host.querySelector(`[data-testid="user-message"][data-step-index="${targetStep}"]`);
        if (exact) return exact;
        // Closest step >= targetStep if exact user step index differs by 1
        for (let i = 0; i < domMsgs.length; i++) {
          const s = Number(domMsgs[i].getAttribute("data-step-index"));
          if (Number.isFinite(s) && Math.abs(s - targetStep) <= 2) return domMsgs[i];
        }
      }
      if (!outline.length && domMsgs[turnNumber - 1]) return domMsgs[turnNumber - 1];
      return null;
    };

    let el = tryFindTargetEl();
    if (!el && vp) {
      // Paginate upwards automatically until target turn mounts
      for (let attempt = 0; attempt < 10 && !el; attempt++) {
        vp.scrollTo({ top: 0, behavior: "instant" });
        const loadBtn = host.querySelector('[data-testid="load-more-status-pill"] button');
        if (loadBtn) loadBtn.click();
        await new Promise((r) => setTimeout(r, 180));
        el = tryFindTargetEl();
      }
    }

    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.style.transition = "box-shadow 250ms ease";
      el.style.boxShadow = "0 0 0 2px rgba(96,165,250,0.65)";
      setTimeout(() => { el.style.boxShadow = ""; }, 1200);
      setTimeout(() => {
        updateVisibleTurnFromDOM();
        renderChatHUD();
        if (sessionState.outlineOpen) renderOutlineDrawer();
      }, 320);
    }
  }

  function jumpToTop() {
    const vp = findChatScrollViewport();
    if (vp) vp.scrollTo({ top: 0, behavior: "smooth" });
  }

  function jumpToBottom() {
    const vp = findChatScrollViewport();
    if (vp) vp.scrollTo({ top: vp.scrollHeight, behavior: "smooth" });
  }

  // ---- Render Chat HUD (Turn Pill + Context Token Capsule + Stepper + Popover + Drawer) ----

  let boundViewport = null;
  let vpScrollRaf = false;

  function ensureHudMounted() {
    const host = findChatOverlayHost();
    if (!host) return null;
    ensureStyles();

    const vp = findChatScrollViewport(host);
    if (vp && vp !== boundViewport) {
      boundViewport = vp;
      vp.addEventListener("scroll", () => {
        if (vpScrollRaf) return;
        vpScrollRaf = true;
        requestAnimationFrame(() => {
          vpScrollRaf = false;
          updateVisibleTurnFromDOM();
          renderChatHUD();
        });
      }, { passive: true });
    }

    let topHud = host.querySelector("#mgy-chat-top-hud");
    if (!topHud) {
      topHud = document.createElement("div");
      topHud.id = "mgy-chat-top-hud";
      topHud.setAttribute("data-mgy-ai-ui", "1");

      const ctxBtn = document.createElement("button");
      ctxBtn.type = "button";
      ctxBtn.id = "mgy-ctx-pill";
      ctxBtn.className = "mgy-hud-pill";
      ctxBtn.style.display = "none";
      ctxBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        sessionState.ctxPopoverOpen = !sessionState.ctxPopoverOpen;
        if (sessionState.ctxPopoverOpen) {
          sessionState.outlineOpen = false;
          fetchActiveSessionMeta(true);
        }
        renderContextPopover();
        renderOutlineDrawer();
      });

      const turnBtn = document.createElement("button");
      turnBtn.type = "button";
      turnBtn.id = "mgy-turn-pill";
      turnBtn.className = "mgy-hud-pill";
      turnBtn.style.display = "none";
      turnBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        sessionState.outlineOpen = !sessionState.outlineOpen;
        if (sessionState.outlineOpen) {
          sessionState.ctxPopoverOpen = false;
          fetchActiveSessionMeta(true);
          maybeFetchChapters();
        }
        renderOutlineDrawer();
        renderContextPopover();
      });

      topHud.appendChild(ctxBtn);
      topHud.appendChild(turnBtn);
      host.appendChild(topHud);
    }

    let stepper = host.querySelector("#mgy-jump-stepper");
    if (!stepper) {
      stepper = document.createElement("div");
      stepper.id = "mgy-jump-stepper";
      stepper.setAttribute("data-mgy-ai-ui", "1");

      const upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.id = "mgy-step-prev";
      upBtn.className = "mgy-step-btn";
      upBtn.title = T.prevTurn;
      upBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`;
      upBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (sessionState.currentTurnIdx > 1) {
          jumpToTurn(sessionState.currentTurnIdx - 1);
        } else {
          jumpToTop();
        }
      });

      const downBtn = document.createElement("button");
      downBtn.type = "button";
      downBtn.id = "mgy-step-next";
      downBtn.className = "mgy-step-btn";
      downBtn.title = T.nextTurn;
      downBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
      downBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (sessionState.currentTurnIdx < sessionState.totalTurns) {
          jumpToTurn(sessionState.currentTurnIdx + 1);
        } else {
          jumpToBottom();
        }
      });

      stepper.appendChild(upBtn);
      stepper.appendChild(downBtn);
      host.appendChild(stepper);
    }

    if (!host.querySelector("#mgy-ctx-popover")) {
      const pop = document.createElement("div");
      pop.id = "mgy-ctx-popover";
      pop.setAttribute("data-mgy-ai-ui", "1");
      pop.addEventListener("click", (ev) => ev.stopPropagation());
      host.appendChild(pop);
    }

    if (!host.querySelector("#mgy-outline-drawer")) {
      const drw = document.createElement("div");
      drw.id = "mgy-outline-drawer";
      drw.setAttribute("data-mgy-ai-ui", "1");
      drw.addEventListener("click", (ev) => ev.stopPropagation());
      host.appendChild(drw);
    }

    return host;
  }

  function renderChatHUD() {
    const host = ensureHudMounted();
    if (!host) return;

    const cid = getActiveCascadeId();
    const ctxBtn = host.querySelector("#mgy-ctx-pill");
    const turnBtn = host.querySelector("#mgy-turn-pill");
    const stepper = host.querySelector("#mgy-jump-stepper");
    const prevBtn = host.querySelector("#mgy-step-prev");
    const nextBtn = host.querySelector("#mgy-step-next");

    if (!cid) {
      if (ctxBtn) ctxBtn.style.display = "none";
      if (turnBtn) turnBtn.style.display = "none";
      if (stepper) stepper.style.display = "none";
      return;
    }

    // 1. Context Token Pill
    const cm = sessionState.contextMeter;
    if (ctxBtn) {
      if (cm && (cm.usedTokens > 0 || cm.sessionTotalTokens > 0)) {
        const pct = Math.max(0, Math.min(100, Number(cm.percentage || 0)));
        const col = pctColor(pct, true);
        const usedLabel = cm.maxTokens > 0
          ? `${pct.toFixed(pct >= 10 ? 0 : 1)}% · ${fmtTok(cm.usedTokens)}/${fmtTok(cm.maxTokens)}`
          : `${fmtTok(cm.sessionTotalTokens || cm.usedTokens)} tok`;
        ctxBtn.innerHTML = `<span style="width:7px;height:7px;border-radius:999px;background:${col};display:inline-block;"></span><span>${esc(usedLabel)}</span>`;
        ctxBtn.title = T.ctxTitle;
        ctxBtn.style.display = "inline-flex";
      } else {
        ctxBtn.style.display = "none";
      }
    }

    // 2. Turn Navigator Pill
    if (turnBtn) {
      if (sessionState.totalTurns > 0) {
        const cur = Math.max(1, Math.min(sessionState.totalTurns, sessionState.currentTurnIdx || sessionState.totalTurns));
        turnBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="14" y2="12"/><line x1="4" y1="18" x2="18" y2="18"/></svg><span>${esc(T.turnFmt(cur, sessionState.totalTurns))}</span>`;
        turnBtn.title = T.outlineTitle;
        turnBtn.style.display = "inline-flex";
      } else {
        turnBtn.style.display = "none";
      }
    }

    // 3. Floating Stepper
    if (stepper && prevBtn && nextBtn) {
      if (sessionState.totalTurns >= 2 || !sessionState.atBottom) {
        stepper.style.display = "flex";
        prevBtn.style.display = sessionState.totalTurns >= 2 ? "flex" : "none";
        prevBtn.disabled = sessionState.currentTurnIdx <= 1 && sessionState.atTop;
        const onLast = sessionState.currentTurnIdx >= sessionState.totalTurns;
        nextBtn.disabled = onLast && sessionState.atBottom;
        nextBtn.innerHTML = onLast
          ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>`
          : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
      } else {
        stepper.style.display = "none";
      }
    }
  }

  function renderContextPopover() {
    const pop = document.getElementById("mgy-ctx-popover");
    if (!pop) return;
    const cm = sessionState.contextMeter;
    if (!sessionState.ctxPopoverOpen || !cm) {
      pop.style.display = "none";
      return;
    }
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

    pop.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span style="font-weight:700;font-size:12.5px;">${esc(T.ctxTitle)}</span>
        <button data-ctx-close type="button" style="background:transparent;border:none;color:inherit;opacity:0.6;cursor:pointer;font-size:15px;line-height:1;">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;padding:8px 10px;border-radius:9px;background:rgba(148,163,184,0.08);">
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;">
          <span style="opacity:0.75;">${esc(T.ctxUsed)}</span>
          <span style="font-weight:700;color:${col};">${pct.toFixed(1)}% (${fmtNum(cm.usedTokens)} / ${fmtNum(cm.maxTokens)})</span>
        </div>
        <div style="height:6px;border-radius:999px;background:rgba(148,163,184,0.22);overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${col};border-radius:999px;"></div>
        </div>
        ${cm.compacted ? `<div style="font-size:11px;color:#38bdf8;">✦ ${esc(T.ctxCompacted(cm.checkpointCount || 1))}</div>` : ""}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11.5px;">
        <div style="padding:6px 8px;border-radius:7px;background:rgba(148,163,184,0.06);display:flex;justify-content:space-between;"><span style="opacity:0.68;">${esc(T.turnIn)}</span><b>${fmtTok(cm.inputTokens)}</b></div>
        <div style="padding:6px 8px;border-radius:7px;background:rgba(148,163,184,0.06);display:flex;justify-content:space-between;"><span style="opacity:0.68;">${esc(T.turnOut)}</span><b>${fmtTok(cm.outputTokens)}</b></div>
        <div style="padding:6px 8px;border-radius:7px;background:rgba(148,163,184,0.06);display:flex;justify-content:space-between;"><span style="opacity:0.68;">${esc(T.turnCache)}</span><b>${fmtTok(cm.cacheReadTokens)}</b></div>
        <div style="padding:6px 8px;border-radius:7px;background:rgba(148,163,184,0.06);display:flex;justify-content:space-between;"><span style="opacity:0.68;">${esc(T.turnThink)}</span><b>${fmtTok(cm.thinkingTokens)}</b></div>
        <div style="padding:6px 8px;border-radius:7px;background:rgba(148,163,184,0.06);display:flex;justify-content:space-between;"><span style="opacity:0.68;">${esc(T.cacheHit)}</span><b>${esc(hitRate)}</b></div>
        <div style="padding:6px 8px;border-radius:7px;background:rgba(148,163,184,0.06);display:flex;justify-content:space-between;"><span style="opacity:0.68;">${esc(T.genSpeed)}</span><b>${esc(speed)}</b></div>
        <div style="padding:6px 8px;border-radius:7px;background:rgba(148,163,184,0.06);display:flex;justify-content:space-between;"><span style="opacity:0.68;">${esc(T.sessTotal)}</span><b>${fmtTok(cm.sessionTotalTokens)}</b></div>
        <div style="padding:6px 8px;border-radius:7px;background:rgba(148,163,184,0.06);display:flex;justify-content:space-between;"><span style="opacity:0.68;">${esc(T.estCost)}</span><b>${esc(cost)}</b></div>
      </div>
      ${cats.length ? `
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="font-size:11px;opacity:0.7;">${esc(T.composition)}</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:11px;">
            ${cats.map((c) => `<span style="padding:2px 7px;border-radius:999px;background:rgba(148,163,184,0.12);">${esc(c.key || c.label || "")}: <b>${fmtTok(c.tokens)}</b> (${Number(c.percent || 0).toFixed(0)}%)</span>`).join("")}
          </div>
        </div>
      ` : ""}
      ${topSteps.length ? `
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="font-size:11px;opacity:0.7;">${esc(T.topSteps)}</div>
          ${topSteps.map((s) => `
            <button data-jump-step="${Number(s.stepIndex || 0)}" type="button" style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;border-radius:6px;border:1px solid rgba(148,163,184,0.18);background:transparent;color:inherit;cursor:pointer;font-size:11px;text-align:left;">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">#${Number(s.stepIndex || 0)} · ${esc(s.label || s.kind || "step")}</span>
              <b style="flex:0 0 auto;opacity:0.82;">${fmtTok(s.tokens)}</b>
            </button>
          `).join("")}
        </div>
      ` : ""}
      <button data-ctx-compact type="button" style="padding:7px 10px;border-radius:8px;border:1px solid rgba(96,165,250,0.4);background:rgba(59,130,246,0.14);color:inherit;font-size:12px;font-weight:600;cursor:pointer;">${esc(T.compactBtn)}</button>
    `;

    pop.querySelector("[data-ctx-close]").addEventListener("click", () => {
      sessionState.ctxPopoverOpen = false;
      renderContextPopover();
    });
    pop.querySelector("[data-ctx-compact]").addEventListener("click", () => {
      sessionState.ctxPopoverOpen = false;
      renderContextPopover();
      fillComposerText("/compact", false);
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
        renderContextPopover();
        jumpToTurn(tNum);
      });
    });
  }

  function renderOutlineDrawer() {
    const drw = document.getElementById("mgy-outline-drawer");
    if (!drw) return;
    if (!sessionState.outlineOpen) {
      drw.style.display = "none";
      return;
    }
    drw.style.display = "flex";

    // Build turns list (prefer server turnOutline, fallback to DOM user messages)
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
      listHtml = `<div style="opacity:0.55;font-size:12px;padding:18px;text-align:center;">${esc(T.noTurns)}</div>`;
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
          <div style="margin-bottom:6px;">
            <button data-ch-toggle="${esc(chKey)}" type="button" style="width:100%;display:flex;align-items:center;gap:6px;padding:6px 8px;border:none;background:rgba(148,163,184,0.08);color:inherit;border-radius:7px;font-size:11.5px;font-weight:700;cursor:pointer;text-align:left;">
              <span style="font-size:9px;opacity:0.7;">${isCol ? "▸" : "▾"}</span>
              <span style="flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(ch.title || (`Chapter ${ci + 1}`))}</span>
              <span style="opacity:0.55;font-weight:500;">${chTurns.length}</span>
            </button>
            ${isCol ? "" : `<div style="display:flex;flex-direction:column;gap:4px;margin-top:4px;padding-left:6px;">${chTurns.map(renderTurnRowHtml).join("")}</div>`}
          </div>
        `;
      });
    } else {
      listHtml = filtered.map(renderTurnRowHtml).join("");
    }

    drw.innerHTML = `
      <div style="padding:12px 14px;border-bottom:1px solid rgba(148,163,184,0.18);display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-weight:700;font-size:13px;">${esc(T.outlineTitle)} (${turns.length})</span>
          <div style="display:inline-flex;align-items:center;gap:4px;">
            <button data-ol-top type="button" style="padding:3px 7px;border-radius:6px;border:1px solid rgba(148,163,184,0.25);background:transparent;color:inherit;font-size:11px;cursor:pointer;">⤒ ${esc(T.jumpTop)}</button>
            <button data-ol-bot type="button" style="padding:3px 7px;border-radius:6px;border:1px solid rgba(148,163,184,0.25);background:transparent;color:inherit;font-size:11px;cursor:pointer;">⤓ ${esc(T.jumpBottom)}</button>
            <button data-ol-close type="button" style="background:transparent;border:none;color:inherit;opacity:0.65;cursor:pointer;font-size:16px;padding:0 4px;">✕</button>
          </div>
        </div>
        <input data-ol-filter type="text" value="${esc(sessionState.outlineFilter)}" placeholder="${esc(T.filterPh)}" style="width:100%;box-sizing:border-box;padding:6px 9px;border-radius:7px;border:1px solid rgba(148,163,184,0.28);background:transparent;color:inherit;font-size:12px;outline:none;" />
      </div>
      <div data-ol-list style="flex:1 1 auto;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:5px;">
        ${listHtml}
      </div>
    `;

    drw.querySelector("[data-ol-close]").addEventListener("click", () => {
      sessionState.outlineOpen = false;
      renderOutlineDrawer();
    });
    drw.querySelector("[data-ol-top]").addEventListener("click", () => jumpToTop());
    drw.querySelector("[data-ol-bot]").addEventListener("click", () => jumpToBottom());

    const filterInp = drw.querySelector("[data-ol-filter]");
    filterInp.addEventListener("input", () => {
      sessionState.outlineFilter = filterInp.value;
      const pos = filterInp.selectionStart;
      renderOutlineDrawer();
      const nf = drw.querySelector("[data-ol-filter]");
      if (nf) {
        nf.focus();
        try { nf.setSelectionRange(pos, pos); } catch (_) {}
      }
    });
    filterInp.addEventListener("keydown", (ev) => ev.stopPropagation());

    drw.querySelectorAll("[data-ch-toggle]").forEach((b) => {
      b.addEventListener("click", () => {
        const k = b.getAttribute("data-ch-toggle");
        if (sessionState.collapsedChapters.has(k)) sessionState.collapsedChapters.delete(k);
        else sessionState.collapsedChapters.add(k);
        renderOutlineDrawer();
      });
    });

    drw.querySelectorAll("[data-turn-jump]").forEach((row) => {
      row.addEventListener("click", () => {
        const tn = Number(row.getAttribute("data-turn-jump"));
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
          <span style="font-weight:700;color:${active ? "#60a5fa" : "inherit"};opacity:${active ? "1" : "0.75"};">#${idx}</span>
          <span style="opacity:0.52;font-size:10.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(metaParts.join(" · "))}</span>
        </div>
        <div style="font-size:12px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word;">${esc(summary)}</div>
      </div>
    `;
  }

  // ---- Feature 4: Next-Prompt Suggestions Bar Above Composer ----

  function renderNextPromptBar() {
    const composer = document.querySelector('[data-testid="chat-composer"]');
    if (!composer || !composer.parentElement) return;
    ensureStyles();

    let bar = document.getElementById("mgy-next-prompt-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "mgy-next-prompt-bar";
      bar.setAttribute("data-mgy-ai-ui", "1");
      composer.parentElement.insertBefore(bar, composer);
    } else if (bar.nextElementSibling !== composer) {
      composer.parentElement.insertBefore(bar, composer);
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
      <span style="font-size:11px;font-weight:600;opacity:0.62;display:inline-flex;align-items:center;gap:3px;margin-right:2px;">✦ ${esc(T.nextSugLabel)}:</span>
      ${sugs.slice(0, 3).map((s, idx) => `
        <span class="mgy-sug-chip">
          <button data-sug-send="${idx}" type="button" style="background:transparent;border:none;color:inherit;cursor:pointer;padding:4px 9px;font-size:12px;text-align:left;max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${esc(s)}">${esc(s)}</button>
          <button data-sug-edit="${idx}" type="button" title="${esc(T.editTip)}" style="background:transparent;border:none;border-left:1px solid rgba(99,102,241,0.22);color:inherit;opacity:0.68;cursor:pointer;padding:4px 7px;font-size:11px;">✎</button>
        </span>
      `).join("")}
      <button data-sug-dismiss type="button" title="${esc(T.dismissTip)}" style="margin-left:auto;background:transparent;border:none;color:inherit;opacity:0.48;cursor:pointer;font-size:12px;padding:2px 5px;">✕</button>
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

  // ---- Feature 3: Multi-Account Cockpit Quotas + Token History Modal ----

  const cockpitState = {
    tab: "accounts", // "accounts" | "tokens"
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
    modal.className = isDark() ? "dark" : "light";
    bd.appendChild(modal);
    document.body.appendChild(bd);

    renderCockpitModalInner(modal);
    loadCockpitQuotas(false, modal);
    loadTokenHistory(false, modal);
  }

  window.__mgyOpenCockpitModal = openCockpitModal;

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
      <div style="display:flex;align-items:center;gap:8px;font-size:12px;">
        <span style="flex:0 0 68px;opacity:0.72;">${esc(label)}</span>
        <div style="flex:1 1 auto;height:6px;border-radius:999px;background:rgba(148,163,184,0.2);overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${col};border-radius:999px;"></div>
        </div>
        <b style="flex:0 0 38px;text-align:right;color:${pct <= 15 ? "#ef4444" : "inherit"};">${pct}%</b>
        ${tokHint ? `<span style="flex:0 0 auto;font-size:11px;opacity:0.58;">${esc(tokHint)}</span>` : ""}
        ${cd ? `<span style="flex:0 0 64px;text-align:right;font-size:11px;opacity:0.55;">${esc(cd)}</span>` : ""}
      </div>
    `;
  }

  function renderCockpitModalInner(modal) {
    if (!modal || !modal.isConnected) return;
    const isAcc = cockpitState.tab === "accounts";
    const busy = isAcc ? cockpitState.loadingQuotas : cockpitState.loadingTokens;

    let bodyHtml = "";
    if (isAcc) {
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
        bodyHtml = `<div style="padding:28px;text-align:center;opacity:0.6;">${busy ? esc(T.refreshing) : "—"}</div>`;
      } else {
        bodyHtml = allAccs.map((acc) => {
          const isCur = !!acc.is_current;
          const pace = calcWeeklyPaceBadge(acc.gemini_weekly);
          const dispEmail = maskEmailAddr(acc.email || acc.name || acc.id, cockpitState.maskEmail);
          return `
            <div style="border:1px solid ${isCur ? "rgba(34,197,94,0.45)" : "rgba(148,163,184,0.22)"};border-radius:11px;padding:12px 14px;background:${isCur ? "rgba(34,197,94,0.05)" : "rgba(148,163,184,0.04)"};display:flex;flex-direction:column;gap:9px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:7px;min-width:0;">
                  <b style="font-size:13.5px;">${esc(dispEmail)}</b>
                  ${acc.subscription_tier ? `<span style="padding:1px 7px;border-radius:999px;font-size:10.5px;font-weight:700;background:rgba(99,102,241,0.18);color:#818cf8;">${esc(acc.subscription_tier)}</span>` : ""}
                  ${isCur ? `<span style="padding:1px 7px;border-radius:999px;font-size:10.5px;font-weight:700;background:rgba(34,197,94,0.18);color:#22c55e;">● ${esc(T.currentBadge)}</span>` : ""}
                  ${pace ? `<span style="padding:1px 7px;border-radius:999px;font-size:10.5px;background:${pace.healthy ? "rgba(16,185,129,0.14)" : "rgba(245,158,11,0.16)"};color:${pace.healthy ? "#10b981" : "#f59e0b"};">${esc(pace.label)}</span>` : ""}
                </div>
                ${!isCur && acc.id ? `
                  <button data-acc-switch="${esc(acc.id)}" data-acc-email="${esc(dispEmail)}" type="button" style="padding:4px 11px;border-radius:7px;border:1px solid rgba(96,165,250,0.45);background:rgba(59,130,246,0.14);color:inherit;font-size:12px;font-weight:600;cursor:pointer;" ${cockpitState.switchingId ? "disabled" : ""}>
                    ${cockpitState.switchingId === acc.id ? esc(T.switching) : esc(T.switchBtn)}
                  </button>
                ` : ""}
              </div>
              <div style="display:flex;flex-direction:column;gap:5px;">
                <div style="font-size:11px;font-weight:600;opacity:0.7;">Gemini</div>
                ${renderAccountBucketRow(T.w5h, acc.gemini_5h)}
                ${renderAccountBucketRow(T.wWeek, acc.gemini_weekly)}
              </div>
              ${(acc.claude_5h || acc.claude_weekly) ? `
                <div style="display:flex;flex-direction:column;gap:5px;">
                  <div style="font-size:11px;font-weight:600;opacity:0.7;">Claude / GPT</div>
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
        bodyHtml = `<div style="padding:28px;text-align:center;opacity:0.6;">${busy ? esc(T.refreshing) : "—"}</div>`;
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
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
            <div style="padding:11px 13px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);background:rgba(148,163,184,0.05);">
              <div style="font-size:11px;opacity:0.65;">${esc(T.kpiToday)}</div>
              <div style="font-size:18px;font-weight:700;margin-top:3px;">${fmtTok(s.today_tokens)}</div>
            </div>
            <div style="padding:11px 13px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);background:rgba(148,163,184,0.05);">
              <div style="font-size:11px;opacity:0.65;">${esc(T.kpi7d)}</div>
              <div style="font-size:18px;font-weight:700;margin-top:3px;">${fmtTok(s.last_7d_tokens)}</div>
            </div>
            <div style="padding:11px 13px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);background:rgba(148,163,184,0.05);">
              <div style="font-size:11px;opacity:0.65;">${esc(T.kpiMonth)}</div>
              <div style="font-size:18px;font-weight:700;margin-top:3px;">${fmtTok(s.this_month_tokens)} <span style="font-size:11px;font-weight:500;opacity:0.6;">(${fmtNum(s.total_steps)} steps)</span></div>
            </div>
            <div style="padding:11px 13px;border-radius:10px;border:1px solid rgba(34,197,94,0.28);background:rgba(34,197,94,0.06);">
              <div style="font-size:11px;opacity:0.75;">${esc(T.kpiValue)}</div>
              <div style="font-size:18px;font-weight:700;color:#22c55e;margin-top:3px;">$${Number(s.estimated_cost_usd || 0).toFixed(2)} ${s.monthly_roi_multiple ? `<span style="font-size:11.5px;">(ROI ${Number(s.monthly_roi_multiple).toFixed(1)}x)</span>` : ""}</div>
            </div>
          </div>
          ${days.length ? `
            <div style="padding:12px 14px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;flex-direction:column;gap:10px;">
              <div style="font-weight:600;font-size:12.5px;">${esc(T.dailyChart)}</div>
              <div style="height:120px;display:flex;align-items:flex-end;gap:6px;padding-top:12px;">
                ${days.map((d) => {
                  const hPct = Math.max(4, Math.round((Number(d.total || 0) / maxDay) * 100));
                  const shortDate = String(d.date || "").slice(5);
                  const tip = `${d.date}: ${fmtTok(d.total)} tok · $${Number(d.cost_usd || 0).toFixed(2)} · ${d.steps || 0} steps`;
                  return `
                    <div title="${esc(tip)}" style="flex:1 1 0;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;">
                      <div style="width:100%;max-width:28px;height:${hPct}%;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,#60a5fa,#6366f1);"></div>
                      <span style="font-size:9.5px;opacity:0.58;white-space:nowrap;">${esc(shortDate)}</span>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          ` : ""}
          ${modelRows.length ? `
            <div style="padding:12px 14px;border-radius:10px;border:1px solid rgba(148,163,184,0.2);display:flex;flex-direction:column;gap:8px;">
              <div style="font-weight:600;font-size:12.5px;">${esc(T.modelRank)}</div>
              ${modelRows.slice(0, 10).map((m) => {
                const tot = Number(m.total || m.total_tokens || 0);
                const wPct = Math.max(2, Math.round((tot / maxMod) * 100));
                const usd = m.cost_usd != null ? `$${Number(m.cost_usd).toFixed(2)}` : "";
                return `
                  <div style="display:flex;flex-direction:column;gap:3px;font-size:12px;">
                    <div style="display:flex;justify-content:space-between;gap:8px;">
                      <span style="font-weight:500;">${esc(m.model || m.name || "Model")}</span>
                      <span style="opacity:0.8;font-variant-numeric:tabular-nums;"><b>${fmtTok(tot)}</b>${usd ? ` · ${esc(usd)}` : ""}</span>
                    </div>
                    <div style="height:5px;border-radius:999px;background:rgba(148,163,184,0.18);overflow:hidden;">
                      <div style="height:100%;width:${wPct}%;background:#6366f1;border-radius:999px;"></div>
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
      <div style="display:flex;align-items:center;justify-content:space-between;padding:13px 18px;border-bottom:1px solid rgba(148,163,184,0.18);">
        <b style="font-size:14.5px;">${esc(T.cockpitTitle)}</b>
        <div style="display:inline-flex;align-items:center;gap:8px;">
          ${isAcc ? `
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;opacity:0.78;cursor:pointer;">
              <input data-ck-mask type="checkbox" ${cockpitState.maskEmail ? "checked" : ""} />
              <span>${esc(T.maskEmail)}</span>
            </label>
          ` : ""}
          <button data-ck-refresh type="button" style="padding:4px 10px;border-radius:7px;border:1px solid rgba(148,163,184,0.28);background:transparent;color:inherit;font-size:12px;cursor:pointer;" ${busy ? "disabled" : ""}>
            ↻ ${busy ? esc(T.refreshing) : esc(T.refresh)}
          </button>
          <button data-ck-close type="button" style="background:transparent;border:none;color:inherit;opacity:0.65;cursor:pointer;font-size:17px;padding:0 4px;">✕</button>
        </div>
      </div>
      <div style="display:flex;gap:8px;padding:8px 18px 0;border-bottom:1px solid rgba(148,163,184,0.15);">
        <button data-ck-tab="accounts" type="button" style="background:transparent;border:none;border-bottom:2px solid ${isAcc ? "#38bdf8" : "transparent"};color:inherit;opacity:${isAcc ? "1" : "0.6"};padding:7px 12px;font-size:13px;font-weight:600;cursor:pointer;">${esc(T.tabAccounts)}</button>
        <button data-ck-tab="tokens" type="button" style="background:transparent;border:none;border-bottom:2px solid ${!isAcc ? "#38bdf8" : "transparent"};color:inherit;opacity:${!isAcc ? "1" : "0.6"};padding:7px 12px;font-size:13px;font-weight:600;cursor:pointer;">${esc(T.tabTokens)}</button>
      </div>
      <div style="padding:15px 18px;overflow-y:auto;flex:1 1 auto;display:flex;flex-direction:column;gap:12px;">
        ${bodyHtml}
      </div>
    `;

    modal.querySelector("[data-ck-close]").addEventListener("click", () => {
      const bd = document.getElementById("mgy-pt-backdrop");
      if (bd) bd.remove();
    });
    modal.querySelector("[data-ck-refresh]").addEventListener("click", () => {
      if (isAcc) loadCockpitQuotas(true, modal);
      else loadTokenHistory(true, modal);
    });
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

  // ---- Feature 5: Real-Time Browser Notifications + Chime + Title Blink + Toast ----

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

  let prevSummariesMap = null; // cascadeId -> { status, needsInput, hasError, title }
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
        gain.gain.exponentialRampToValueAtTime(0.09, now + i * 0.11 + 0.02);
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
    baseDocTitle = document.title.replace(/^[🔔✅⚠️]\s*\[[^\]]+\]\s*/, "") || "Multigravity";
    let flip = false;
    titleBlinkTimer = setInterval(() => {
      if (!document.hidden) {
        stopTitleBlink();
        return;
      }
      flip = !flip;
      document.title = flip ? `${badgeText} ${baseDocTitle}` : baseDocTitle;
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

  function showInAppToast(icon, heading, body, cascadeId) {
    ensureStyles();
    let stack = document.getElementById("mgy-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "mgy-toast-stack";
      stack.setAttribute("data-mgy-ai-ui", "1");
      document.body.appendChild(stack);
    }
    const item = document.createElement("div");
    item.className = "mgy-notif-toast";
    item.innerHTML = `
      <span style="font-size:16px;line-height:1.2;">${esc(icon)}</span>
      <div style="flex:1 1 auto;min-width:0;">
        <div style="font-weight:700;font-size:12.5px;">${esc(heading)}</div>
        <div style="opacity:0.82;font-size:12px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(body)}</div>
        ${cascadeId ? `<div style="font-size:10.5px;color:#60a5fa;margin-top:3px;">${esc(T.notifClickView)} →</div>` : ""}
      </div>
    `;
    item.addEventListener("click", () => {
      item.remove();
      if (cascadeId && getActiveCascadeId() !== cascadeId) {
        history.pushState(null, "", `/c/${cascadeId}`);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
    });
    stack.appendChild(item);
    setTimeout(() => { if (item.isConnected) item.remove(); }, 6500);
  }

  function dispatchConversationNotification(kind, title, cascadeId, forceEvenIfActive) {
    if (!notifPrefs.enabled && !forceEvenIfActive) return;
    const isViewingSame = !document.hidden && document.hasFocus() && cascadeId && getActiveCascadeId() === cascadeId;
    if (isViewingSame && !forceEvenIfActive) return;

    const icon = kind === "action" ? "🔔" : (kind === "error" ? "⚠️" : "✅");
    const heading = kind === "action" ? T.notifActionTitle : (kind === "error" ? T.notifErrorTitle : T.notifDoneTitle);

    playAlertChime(kind);
    startTitleBlink(`${icon} [${heading}]`);

    // System OS Notification when supported & granted
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        const n = new Notification(`${icon} ${heading}`, {
          body: title,
          tag: "mgy-" + (cascadeId || "test") + "-" + kind
        });
        n.onclick = () => {
          window.focus();
          if (cascadeId && getActiveCascadeId() !== cascadeId) {
            history.pushState(null, "", `/c/${cascadeId}`);
            window.dispatchEvent(new PopStateEvent("popstate"));
          }
          n.close();
        };
      } catch (_) {}
    }

    // Show clickable toast if user is on another conversation or testing
    if (!document.hidden || forceEvenIfActive || getActiveCascadeId() !== cascadeId) {
      showInAppToast(icon, heading, title, cascadeId);
    }
  }

  function openNotifSettingsModal() {
    ensureStyles();
    let bd = document.getElementById("mgy-pt-backdrop");
    if (bd) bd.remove();
    bd = document.createElement("div");
    bd.id = "mgy-pt-backdrop";
    bd.setAttribute("data-mgy-ai-ui", "1");
    bd.addEventListener("click", (ev) => { if (ev.target === bd) bd.remove(); });

    const modal = document.createElement("div");
    modal.id = "mgy-pt-modal";
    modal.style.width = "min(460px, 94vw)";
    modal.className = isDark() ? "dark" : "light";
    bd.appendChild(modal);
    document.body.appendChild(bd);

    const render = () => {
      const hasSys = "Notification" in window && window.isSecureContext;
      const perm = ("Notification" in window) ? Notification.permission : "unsupported";
      const permText = !hasSys
        ? T.notifInsecure
        : (perm === "granted" ? T.notifGranted : (perm === "denied" ? T.notifDenied : perm));

      modal.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:13px 16px;border-bottom:1px solid rgba(148,163,184,0.18);">
          <b style="font-size:14px;">🔔 ${esc(T.notifTitle)}</b>
          <button data-nf-close type="button" style="background:transparent;border:none;color:inherit;opacity:0.65;cursor:pointer;font-size:16px;">✕</button>
        </div>
        <div style="padding:15px 16px;display:flex;flex-direction:column;gap:12px;font-size:13px;">
          <label style="display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
            <span>${esc(T.notifEnable)}</span>
            <input data-nf-enable type="checkbox" ${notifPrefs.enabled ? "checked" : ""} />
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
            <span>${esc(T.notifSound)}</span>
            <input data-nf-sound type="checkbox" ${notifPrefs.sound ? "checked" : ""} />
          </label>
          <div style="padding:10px 12px;border-radius:9px;background:rgba(148,163,184,0.08);display:flex;flex-direction:column;gap:6px;font-size:12px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span style="opacity:0.75;">${esc(T.notifSysPerm)}</span>
              <b>${esc(permText)}</b>
            </div>
            ${hasSys && perm === "default" ? `
              <button data-nf-grant type="button" style="margin-top:4px;padding:6px 10px;border-radius:7px;border:none;background:#2563eb;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">${esc(T.notifGrantBtn)}</button>
            ` : ""}
          </div>
          <button data-nf-test type="button" style="padding:8px 12px;border-radius:8px;border:1px solid rgba(96,165,250,0.45);background:rgba(59,130,246,0.14);color:inherit;font-size:12.5px;font-weight:600;cursor:pointer;">🔔 ${esc(T.notifTestBtn)}</button>
        </div>
      `;

      modal.querySelector("[data-nf-close]").addEventListener("click", () => bd.remove());
      modal.querySelector("[data-nf-enable]").addEventListener("change", (ev) => {
        notifPrefs.enabled = ev.target.checked;
        try { localStorage.setItem("mgy_desktop_notif_enabled", notifPrefs.enabled ? "1" : "0"); } catch (_) {}
        updateSidebarBellState();
      });
      modal.querySelector("[data-nf-sound]").addEventListener("change", (ev) => {
        notifPrefs.sound = ev.target.checked;
        try { localStorage.setItem("mgy_desktop_notif_sound", notifPrefs.sound ? "1" : "0"); } catch (_) {}
      });
      const grantBtn = modal.querySelector("[data-nf-grant]");
      if (grantBtn) {
        grantBtn.addEventListener("click", async () => {
          try { await Notification.requestPermission(); } catch (_) {}
          render();
        });
      }
      modal.querySelector("[data-nf-test]").addEventListener("click", () => {
        dispatchConversationNotification("done", T.notifTestBody, getActiveCascadeId(), true);
      });
    };
    render();
  }

  window.__mgyOpenNotifSettings = openNotifSettingsModal;

  function updateSidebarBellState() {
    const bell = document.getElementById("mgy-desktop-notif-btn");
    if (!bell) return;
    bell.style.opacity = notifPrefs.enabled ? "0.85" : "0.4";
    bell.textContent = notifPrefs.enabled ? "🔔" : "🔕";
  }

  // ---- Real-Time Events WebSocket (/gateway/events) ----

  let eventsWs = null;
  let eventsDiffTimer = null;

  async function pollSummariesAndDiff() {
    try {
      const res = await fetch("/exa.language_server_pb.LanguageServerService/GetAllCascadeTrajectories", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "Connect-Protocol-Version": "1" },
        body: "{}"
      });
      if (!res.ok) return;
      const data = await res.json();
      const sums = (data && data.trajectorySummaries) || {};
      const nextMap = new Map();

      for (const [cid, s] of Object.entries(sums)) {
        if (!s || s.isSubagent || s.parentConversationId || (s.nestingDepth && s.nestingDepth > 0)) continue;
        const ann = s.annotations || {};
        if (ann.archived) continue;
        const title = (ann.title || s.summary || cid.slice(0, 8)).trim();
        const st = String(s.status || "");
        const needsInput = !!s.needsInput;
        const hasError = !!s.hasError || st === "CASCADE_RUN_STATUS_ERROR";
        const isRunning = st === "CASCADE_RUN_STATUS_RUNNING" || !!s.hasRunningSubagents || !!s.notFullyIdle;

        nextMap.set(cid, { isRunning, needsInput, hasError, title });

        if (prevSummariesMap && prevSummariesMap.has(cid)) {
          const prev = prevSummariesMap.get(cid);
          if (!prev.needsInput && needsInput) {
            dispatchConversationNotification("action", title, cid, false);
          } else if (!prev.hasError && hasError) {
            dispatchConversationNotification("error", title, cid, false);
          } else if (prev.isRunning && !isRunning && !hasError) {
            dispatchConversationNotification("done", title, cid, false);
          }
        }
      }
      prevSummariesMap = nextMap;

      // Also refresh active session's contextMeter, turnOutline, and nextPrompt suggestions
      if (getActiveCascadeId()) {
        fetchActiveSessionMeta(false);
      }
    } catch (_) {}
  }

  function scheduleEventsDiff() {
    if (eventsDiffTimer) return;
    eventsDiffTimer = setTimeout(() => {
      eventsDiffTimer = null;
      pollSummariesAndDiff();
    }, 650);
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
          if (msg && (msg.type === "hello" || msg.type === "changed")) {
            scheduleEventsDiff();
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

  // ---- Mount Sidebar Quota Card Enhancements (Cockpit Dashboard + Bell Button) ----

  function mountSidebarButtons() {
    const qHdr = document.querySelector("#mgy-desktop-quota-card > div:first-child");
    const qRefresh = document.getElementById("mgy-desktop-quota-refresh");
    const qBody = document.getElementById("mgy-desktop-quota-body");
    const aiBtn = document.getElementById("mgy-desktop-ai-btn");

    if (qHdr && qRefresh && !document.getElementById("mgy-desktop-cockpit-btn")) {
      const ckBtn = document.createElement("button");
      ckBtn.id = "mgy-desktop-cockpit-btn";
      ckBtn.type = "button";
      ckBtn.title = T.cockpitTitle;
      ckBtn.style.cssText = "flex:0 0 auto;background:transparent;border:none;color:inherit;opacity:0.72;cursor:pointer;padding:1px 3px;border-radius:5px;font-size:11px;line-height:1;";
      ckBtn.textContent = "📊";
      ckBtn.addEventListener("mouseenter", () => { ckBtn.style.opacity = "1"; ckBtn.style.background = "rgba(148,163,184,0.14)"; });
      ckBtn.addEventListener("mouseleave", () => { ckBtn.style.opacity = "0.72"; ckBtn.style.background = "transparent"; });
      ckBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openCockpitModal("accounts");
      });
      qHdr.insertBefore(ckBtn, qRefresh);
    }

    // Place the Browser Notification bell right beside the AI Translate row so the collapsed quota bar stays wide
    if (aiBtn && aiBtn.parentElement && !document.getElementById("mgy-desktop-notif-btn")) {
      const rowWrap = document.createElement("div");
      rowWrap.style.cssText = "display:flex;align-items:center;gap:4px;width:100%;";
      aiBtn.parentElement.insertBefore(rowWrap, aiBtn);
      aiBtn.style.flex = "1 1 auto";
      aiBtn.style.minWidth = "0";
      rowWrap.appendChild(aiBtn);

      const bellBtn = document.createElement("button");
      bellBtn.id = "mgy-desktop-notif-btn";
      bellBtn.type = "button";
      bellBtn.title = T.notifTitle;
      bellBtn.style.cssText = "flex:0 0 auto;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;background:transparent;border:none;color:inherit;opacity:0.82;cursor:pointer;border-radius:8px;font-size:13px;line-height:1;";
      bellBtn.addEventListener("mouseenter", () => { bellBtn.style.opacity = "1"; bellBtn.style.background = "rgba(148,163,184,0.14)"; });
      bellBtn.addEventListener("mouseleave", () => { updateSidebarBellState(); bellBtn.style.background = "transparent"; });
      bellBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openNotifSettingsModal();
      });
      rowWrap.appendChild(bellBtn);
      updateSidebarBellState();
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
      if (location.pathname !== lastPath) {
        lastPath = location.pathname;
        fetchActiveSessionMeta(true);
      } else {
        updateVisibleTurnFromDOM();
        renderChatHUD();
        renderNextPromptBar();
      }
    });
  }

  function boot() {
    ensureStyles();
    mountSidebarButtons();
    lastPath = location.pathname;
    fetchActiveSessionMeta(true);
    pollSummariesAndDiff();
    connectEventsSocket();

    window.addEventListener("mgy-ai-prefs-updated", () => {
      sessionState.lastEtag = "";
      sessionState.chaptersFetchedKey = "";
      sessionState.dismissedPromptKey = "";
      fetchActiveSessionMeta(true);
      if (sessionState.outlineOpen) maybeFetchChapters();
    });

    // Close popovers on outside click / Escape
    document.addEventListener("click", (ev) => {
      const t = ev.target;
      if (sessionState.ctxPopoverOpen && t && !t.closest("#mgy-ctx-popover") && !t.closest("#mgy-ctx-pill")) {
        sessionState.ctxPopoverOpen = false;
        renderContextPopover();
      }
      if (sessionState.outlineOpen && t && !t.closest("#mgy-outline-drawer") && !t.closest("#mgy-turn-pill")) {
        sessionState.outlineOpen = false;
        renderOutlineDrawer();
      }
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        if (sessionState.ctxPopoverOpen) {
          sessionState.ctxPopoverOpen = false;
          renderContextPopover();
        }
        if (sessionState.outlineOpen) {
          sessionState.outlineOpen = false;
          renderOutlineDrawer();
        }
        const bd = document.getElementById("mgy-pt-backdrop");
        if (bd) bd.remove();
      }
    });

    // Unlock WebAudio on first user gesture so background chimes can play smoothly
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
      for (let i = 0; i < mutations.length; i++) {
        const t = mutations[i].target;
        if (t && t.nodeType === 1 && t.closest && t.closest('[data-mgy-ai-ui="1"]')) continue;
        onDomActivity();
        break;
      }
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
