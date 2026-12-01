(() => {
  if (window.__MGY_DESKTOP_AI_ASSIST_INIT__) return;
  window.__MGY_DESKTOP_AI_ASSIST_INIT__ = true;

  const UI_LANG = String(window.__MGY_DESKTOP_LANG__ || "zh");
  const IS_EN = UI_LANG === "en";
  const IS_JA = UI_LANG === "ja";
  const IS_ZH_HANT = UI_LANG === "zh-Hant";

  const L = IS_EN ? {
    btnLabel: "AI Translate",
    modalTitle: "AI Assist & Translation Logs",
    tabSettings: "Settings & Engine",
    tabLogs: "Translation Logs",
    secToggles: "Translation & Assist Toggles",
    tTitle: "Auto-translate new conversation titles",
    tTitleSub: "Translates newly created English conversation titles in the background (existing history stays untouched).",
    tStepPlan: "Live Step Plan translation",
    tStepPlanSub: "Automatically translates English checklist steps in the conversation view.",
    tFocus: "Live Focus / status translation",
    tFocusSub: "Translates real-time agent activity status text.",
    tDetail: "Lazy Thinking & Tool Summary translation",
    tDetailSub: "Translates thinking blocks only when expanded and tool group headers. Tool output results are NEVER auto-translated.",
    tChapter: "Outline chapter title translation",
    tChapterSub: "Generates and translates section chapter titles in the Conversation Outline drawer.",
    tNextPrompt: "Next-prompt suggestion chips",
    tNextPromptSub: "Shows AI-predicted follow-up prompt chips above the input box after a turn completes.",
    tLang: "Target translation language",
    secEngine: "Inference Channels (Translation & Next-Prompt)",
    engineTabTranslate: "Translation Engine",
    engineTabNextPrompt: "Next-Prompt Engine",
    optInheritTranslate: "Follow Translation Engine",
    provider: "Provider",
    presets: "Quick Presets",
    baseUrl: "Base URL",
    apiKey: "API Key",
    apiKeySaved: "Saved: ",
    apiKeyClear: "Clear Key",
    modelId: "Model ID",
    fetchModels: "Fetch Remote Models",
    fetching: "Fetching...",
    saveBtn: "Save Settings",
    testBtn: "Test Translation Now",
    testPromptBtn: "Test Prompt Engine",
    testing: "Testing...",
    savedOk: "Saved successfully",
    logsFilterAll: "All Modules",
    logsStatusAll: "All Status",
    logsStatusErr: "Errors Only",
    logsStatusCache: "Cache Hits",
    logsRefresh: "Refresh",
    logsClear: "Clear Logs",
    logsEmpty: "No translation logs recorded yet.",
    logsNote: "Records client, trigger module, provider/model, latency, cache hits, errors, and source -> translated samples (never logs API keys).",
    pillTranslate: "Translate",
    pillTranslating: "Translating...",
    pillOriginal: "Original",
    pillTranslated: "Translated",
    close: "Close"
  } : IS_JA ? {
    btnLabel: "AI 翻訳",
    modalTitle: "AI アシスト・翻訳ログ",
    tabSettings: "翻訳設定とエンジン",
    tabLogs: "翻訳ログ・モジュール診断",
    secToggles: "翻訳スイッチ",
    tTitle: "新規会話タイトル自動翻訳",
    tTitleSub: "新規作成された英語の会話タイトルを自動翻訳します（既存の履歴は変更しません）。",
    tStepPlan: "ステップ計画のリアルタイム翻訳",
    tStepPlanSub: "会話内の英語チェックリストステップを自動翻訳します。",
    tFocus: "実行中ステータスの翻訳",
    tFocusSub: "エージェントの現在の作業ステータスを自動翻訳します。",
    tDetail: "思考・ツール見出しの展開時翻訳",
    tDetailSub: "思考ブロックは展開時のみ翻訳。ツール実行結果は自動翻訳しません。",
    tChapter: "アウトライン章タイトル自動翻訳",
    tChapterSub: "会話アウトラインドロワーのセクション見出しを自動生成・翻訳します。",
    tNextPrompt: "次のプロンプト提案チップ",
    tNextPromptSub: "応答完了後に入力欄の上に次の質問・指示候補を表示します。",
    tLang: "翻訳先言語",
    secEngine: "推論チャンネル (翻訳 / プロンプト提案)",
    engineTabTranslate: "翻訳エンジン",
    engineTabNextPrompt: "プロンプト提案エンジン",
    optInheritTranslate: "翻訳エンジンに追従",
    provider: "プロバイダー",
    presets: "プリセット",
    baseUrl: "Base URL",
    apiKey: "API キー",
    apiKeySaved: "保存済み: ",
    apiKeyClear: "キーを削除",
    modelId: "モデル ID",
    fetchModels: "モデル一覧を取得",
    fetching: "取得中...",
    saveBtn: "設定を保存",
    testBtn: "翻訳テスト",
    testPromptBtn: "提案エンジンをテスト",
    testing: "テスト中...",
    savedOk: "保存しました",
    logsFilterAll: "すべて",
    logsStatusAll: "すべての状態",
    logsStatusErr: "エラーのみ",
    logsStatusCache: "キャッシュのみ",
    logsRefresh: "更新",
    logsClear: "ログ消去",
    logsEmpty: "翻訳ログはまだありません。",
    logsNote: "クライアント・発火モジュール・モデル・所要時間・キャッシュ・サンプルを記録します（APIキーは記録しません）。",
    pillTranslate: "翻訳",
    pillTranslating: "翻訳中...",
    pillOriginal: "原文",
    pillTranslated: "訳文",
    close: "閉じる"
  } : IS_ZH_HANT ? {
    btnLabel: "AI 翻譯",
    modalTitle: "AI 輔助與翻譯日誌",
    tabSettings: "翻譯設定與引擎",
    tabLogs: "翻譯日誌與觸發模組",
    secToggles: "翻譯開關",
    tTitle: "自動翻譯新對話標題",
    tTitleSub: "僅翻譯開啟後新建的英文對話標題，不改寫既有歷史標題。",
    tStepPlan: "步驟計畫即時翻譯",
    tStepPlanSub: "自動翻譯對話中顯示的英文步驟計畫清單。",
    tFocus: "即時焦點與狀態翻譯",
    tFocusSub: "即時翻譯智慧體目前正在執行的英文狀態文案。",
    tDetail: "思考過程與工具群組標題懶翻譯",
    tDetailSub: "思考過程僅在手動展開時按需翻譯；工具執行結果永不自動翻譯。",
    tChapter: "大綱章節標題自動翻譯",
    tChapterSub: "在右側對話大綱抽屜中自動產生並翻譯階段章節標題。",
    tNextPrompt: "下一步提示詞建議氣泡",
    tNextPromptSub: "每輪對話完成後在輸入框上方顯示快捷後續指令建議。",
    tLang: "目標翻譯語言",
    secEngine: "推理通道（翻譯與提示詞建議可獨立配置）",
    engineTabTranslate: "翻譯推理通道",
    engineTabNextPrompt: "提示詞建議通道",
    optInheritTranslate: "跟隨翻譯通道",
    provider: "供應商",
    presets: "快捷預設端點",
    baseUrl: "Base URL",
    apiKey: "API Key",
    apiKeySaved: "已儲存：",
    apiKeyClear: "清除密鑰",
    modelId: "模型 ID",
    fetchModels: "拉取遠端模型",
    fetching: "拉取中...",
    saveBtn: "儲存設定",
    testBtn: "立即測試翻譯",
    testPromptBtn: "測試建議通道",
    testing: "測試中...",
    savedOk: "設定已儲存並立即生效",
    logsFilterAll: "全部模組",
    logsStatusAll: "全部狀態",
    logsStatusErr: "僅錯誤",
    logsStatusCache: "僅快取命中",
    logsRefresh: "重新整理",
    logsClear: "清空日誌",
    logsEmpty: "暫無翻譯日誌記錄。",
    logsNote: "記錄每次翻譯的來源端、觸發模組、模型通道、耗時、快取命中與原文譯文樣本（絕不記錄 API Key）。",
    pillTranslate: "翻譯",
    pillTranslating: "翻譯中…",
    pillOriginal: "原文",
    pillTranslated: "看譯文",
    close: "關閉"
  } : {
    btnLabel: "AI 翻译",
    modalTitle: "AI 辅助与翻译日志",
    tabSettings: "翻译设置与引擎",
    tabLogs: "翻译日志与触发模块",
    secToggles: "翻译开关",
    tTitle: "自动翻译新对话标题",
    tTitleSub: "仅翻译开启后新建的英文对话标题，不改写已有历史标题。",
    tStepPlan: "步骤计划实时翻译",
    tStepPlanSub: "自动翻译对话视图中的英文步骤计划列表。",
    tFocus: "实时焦点 / 执行状态翻译",
    tFocusSub: "实时翻译智能体当前正在运行的英文状态文案。",
    tDetail: "思考过程与工具组标题懒翻译",
    tDetailSub: "思考过程仅在展开时按需翻译；工具执行结果永不自动翻译。",
    tChapter: "对话大纲章节标题翻译",
    tChapterSub: "在右侧「第 X/Y 轮」大纲抽屉中自动生成并翻译阶段章节标题。",
    tNextPrompt: "下一步提示词建议气泡",
    tNextPromptSub: "每轮对话完成后在输入框上方挂载快捷追问与后续指令建议。",
    tLang: "目标翻译语言",
    secEngine: "推理通道（支持翻译与提示词建议独立选型）",
    engineTabTranslate: "翻译推理通道",
    engineTabNextPrompt: "提示词建议通道",
    optInheritTranslate: "跟随翻译通道",
    provider: "供应商",
    presets: "快捷预设端点",
    baseUrl: "Base URL",
    apiKey: "API Key",
    apiKeySaved: "已保存：",
    apiKeyClear: "清除密钥",
    modelId: "模型 ID",
    fetchModels: "拉取远程模型",
    fetching: "拉取中...",
    saveBtn: "保存配置",
    testBtn: "立即测试翻译",
    testPromptBtn: "测试建议通道",
    testing: "测试中...",
    savedOk: "配置已保存并立即生效",
    logsFilterAll: "全部模块",
    logsStatusAll: "全部状态",
    logsStatusErr: "仅错误",
    logsStatusCache: "仅缓存命中",
    logsRefresh: "刷新",
    logsClear: "清空日志",
    logsEmpty: "暂无翻译日志记录。",
    logsNote: "记录每次翻译的来源端、触发模块、模型通道、耗时、缓存命中与原文译文样本（绝不记录 API Key）。",
    pillTranslate: "翻译",
    pillTranslating: "翻译中…",
    pillOriginal: "原文",
    pillTranslated: "看译文",
    close: "关闭"
  };

  const state = {
    loaded: false,
    status: null,
    prefs: {
      titleTranslateEnabled: false,
      titleTranslateLang: "",
      stepPlanTranslateEnabled: true,
      focusTranslateEnabled: true,
      stepDetailTranslateEnabled: false,
      chapterTitleTranslateEnabled: true,
      nextPromptEnabled: true,
      engineMode: "",
      customBaseUrl: "",
      customModel: "",
      nextPromptEngineMode: "",
      nextPromptCustomBaseUrl: "",
      nextPromptCustomModel: ""
    },
    resolvedLang: UI_LANG === "zh" ? "zh-Hans" : UI_LANG,
    providers: [],
    usingCustomEngine: false,
    hasCustomApiKey: false,
    maskedApiKey: "",
    savedKeySlots: {},
    modelName: "",
    nextPromptUsingCustomEngine: false,
    nextPromptHasCustomApiKey: false,
    nextPromptMaskedApiKey: "",
    nextPromptModelName: "",
    engineTarget: "translate",
    cache: new Map(), // key = kind + "|" + lang + "|" + orig -> translated
    inFlight: new Set(),
    failedUntil: new Map(),
    inlineQueues: new Map(), // bucketKey = module|kind -> Map(orig -> Set(TextNode))
    inlineTimer: null,
    thoughtStates: new WeakMap(), // containerEl -> { origSig, showingTr, translatedParts, loading, tailTimer, lastLen }
    textOrigMap: new WeakMap(),   // TextNode -> { orig, tr }
    userExpandedTriggers: new WeakSet(), // thinking triggers explicitly clicked by the user
    lastUserActivityAt: Date.now(),
    modalOpen: false,
    activeTab: "settings",
    logModuleFilter: "",
    logStatusFilter: "",
    remoteModels: [],
    pendingClearKey: false
  };

  function getActiveCascadeId() {
    const m = location.pathname.match(/\/c\/([0-9a-fA-F-]{8,64})/);
    return m ? m[1] : "";
  }

  function effectiveTargetLang() {
    const explicit = (state.prefs.titleTranslateLang || "").trim();
    if (explicit) return explicit;
    if (state.resolvedLang) return state.resolvedLang;
    if (UI_LANG === "zh") return "zh-Hans";
    return UI_LANG;
  }

  function isEnglishTarget(lang) {
    const l = String(lang || "").toLowerCase();
    return l === "en" || l.startsWith("en-");
  }

  const RE_GLUE_WORDS = /\b(?:the|and|for|with|from|into|that|this|when|while|after|before|should|would|could|have|has|had|been|being|are|was|were|will|check|verify|update|fix|build|test|read|write|create|delete|remove|add|run|running|waiting|completed|failed|analyzing|inspecting|searching|loading|fetching|generating|configuring|deploying|refactoring|implementing|comprehensive|summary|guide|report|plan)\b/i;

  function stripNonProseTokens(raw) {
    return String(raw || "")
      .replace(/`[^`]*`/g, " ")
      .replace(/\]\((?:https?:|file:|\/)[^)\s]*\)/gi, "]")
      .replace(/\b(?:https?|file):\/\/[^\s<>)"']+/gi, " ")
      .replace(/(?:^|[\s(])(?:\/[\w.+\-]+){2,}/g, " ")
      .replace(/\b[\w.+\-]+\.(?:tsx?|jsx?|go|swift|py|rs|md|json|ya?ml|css|scss|html|sh|sql|proto|pb|xcstrings|toml|lock|mjs|cjs|vue|svelte|kt|java|c|cpp|h|hpp)\b/gi, " ")
      .replace(/\b(?:[a-z]+[A-Z]\w*|\w+_\w+)\b/g, " ")
      .trim();
  }

  function needsTranslation(raw, targetLang) {
    const t = String(raw || "").trim();
    if (!t || t.length < 4 || t.length > 2400) return false;
    if (isEnglishTarget(targetLang)) return false;
    if ((t.startsWith("{") && t.endsWith("}")) || (t.startsWith("[") && t.endsWith("]"))) return false;
    if (!t.includes(" ") && (t.startsWith("/") || t.includes("/Users/") || t.includes("C:\\") || /[._/:\\]/.test(t))) return false;

    const prose = stripNonProseTokens(t);
    if (!prose) return false;

    let han = 0, kana = 0, latin = 0;
    for (let i = 0; i < prose.length; i++) {
      const c = prose.charCodeAt(i);
      if ((c >= 0x4e00 && c <= 0x9fff) || (c >= 0x3400 && c <= 0x4dbf)) han++;
      else if (c >= 0x3040 && c <= 0x30ff) kana++;
      else if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) latin++;
    }
    const base = String(targetLang || "").toLowerCase().split("-")[0];
    if (base === "zh") {
      if (kana >= 2) return true;
      if (han > 0 && han * 3 >= (han + latin)) return false;
      if (han >= 2 && !RE_GLUE_WORDS.test(prose)) return false;
      return latin >= 4;
    }
    if (base === "ja") {
      if (kana >= 2 && (kana + han) * 3 >= (kana + han + latin)) return false;
      return latin >= 4 || han >= 2;
    }
    return latin >= 4 || han >= 2 || kana >= 2;
  }

  function isInsideProtectedTag(node) {
    let el = node && node.nodeType === 1 ? node : (node ? node.parentElement : null);
    while (el) {
      const tag = el.tagName;
      if (tag === "PRE" || tag === "CODE" || tag === "TEXTAREA" || tag === "INPUT" || tag === "SCRIPT" || tag === "STYLE") {
        return true;
      }
      if (el.isContentEditable || el.getAttribute("data-mgy-ai-ui") === "1") return true;
      el = el.parentElement;
    }
    return false;
  }

  function getCacheKey(kind, lang, text) {
    return kind + "|" + String(lang || "").toLowerCase() + "|" + text;
  }

  async function loadPrefs() {
    try {
      const t0 = Date.now();
      const res = await fetch("/gateway/ai-assist/prefs", { credentials: "same-origin" });
      if (!res.ok) return;
      const dateHdr = res.headers.get("Date");
      if (dateHdr) {
        const srvMs = Date.parse(dateHdr);
        const now = Date.now();
        if (Number.isFinite(srvMs)) {
          const halfRtt = Math.min(2000, Math.max(0, (now - t0) / 2));
          const diff = (srvMs + halfRtt) - now;
          window.__MGY_CLOCK_OFFSET_MS__ = Math.abs(diff) > 1500 ? Math.round(diff) : 0;
        }
      }
      const data = await res.json();
      applyStatusPayload(data);
      state.loaded = true;
      updateFooterButtonDot();
      scheduleDomScan();
      maybeKickTitleSync();
    } catch (_) {}
  }

  function applyStatusPayload(data) {
    if (!data || typeof data !== "object") return;
    state.status = data;
    if (data.prefs && typeof data.prefs === "object") {
      state.prefs = Object.assign({}, state.prefs, data.prefs);
    }
    state.resolvedLang = data.resolvedLang || state.resolvedLang;
    state.providers = Array.isArray(data.providers) ? data.providers : state.providers;
    state.usingCustomEngine = !!data.usingCustomEngine;
    state.hasCustomApiKey = !!data.hasCustomApiKey;
    state.maskedApiKey = data.maskedApiKey || "";
    state.savedKeySlots = (data.savedKeySlots && typeof data.savedKeySlots === "object") ? data.savedKeySlots : {};
    state.modelName = data.modelName || data.modelId || "";
    state.nextPromptUsingCustomEngine = !!data.nextPromptUsingCustomEngine;
    state.nextPromptHasCustomApiKey = !!data.nextPromptHasCustomApiKey;
    state.nextPromptMaskedApiKey = data.nextPromptMaskedApiKey || "";
    state.nextPromptModelName = data.nextPromptModelName || data.nextPromptModelId || "";
  }

  let lastTitleKickAt = 0;
  let lastSeenCascadeId = "";
  let newConvoKickTimers = [];

  function maybeKickTitleSync(force) {
    if (!state.prefs.titleTranslateEnabled) return;
    const now = Date.now();
    if (!force && now - lastTitleKickAt < 18000) return;
    lastTitleKickAt = now;
    // Desktop Web receives updates via gRPC-Web / StreamAgentStateUpdates instead of polling
    // GetAllCascadeTrajectories JSON; trigger the gateway RPC directly so gateway.title_auto
    // picks up newly created Desktop conversations promptly.
    fetch("/exa.language_server_pb.LanguageServerService/GetAllCascadeTrajectories", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "Connect-Protocol-Version": "1"
      },
      body: "{}"
    }).catch(() => {});
  }

  function checkCascadeNavigationForTitleSync() {
    const cid = getActiveCascadeId();
    if (!cid || cid === lastSeenCascadeId) return;
    lastSeenCascadeId = cid;
    newConvoKickTimers.forEach((t) => clearTimeout(t));
    newConvoKickTimers = [];
    if (!state.prefs.titleTranslateEnabled) return;
    // Antigravity generates the initial English title a few seconds after the first message;
    // kick title sync shortly after entering a conversation so new titles translate promptly.
    newConvoKickTimers.push(setTimeout(() => maybeKickTitleSync(true), 4500));
    newConvoKickTimers.push(setTimeout(() => maybeKickTitleSync(true), 14000));
  }

  async function callTranslateAPI(sourceModule, kind, items, force) {
    const lang = effectiveTargetLang();
    if (!items || !items.length) return {};
    const payload = {
      client: "desktop",
      sourceModule: sourceModule,
      cascadeId: getActiveCascadeId(),
      targetLang: lang,
      force: !!force,
      items: items.map((it) => ({ id: it.id, kind: kind, text: it.text }))
    };
    const res = await fetch("/gateway/ai-assist/translate", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    return (data && data.translations) ? data.translations : {};
  }

  function applyTranslatedTextNode(node, orig, tr) {
    if (!node || !node.isConnected) return;
    const raw = node.nodeValue || "";
    const leading = raw.match(/^\s*/)[0] || "";
    const trailing = raw.match(/\s*$/)[0] || "";
    const finalVal = leading + tr + trailing;
    state.textOrigMap.set(node, { orig: orig, tr: finalVal });
    if (node.nodeValue !== finalVal) {
      node.nodeValue = finalVal;
    }
    const parent = node.parentElement;
    if (parent && !parent.title) {
      parent.title = orig;
    }
  }

  const LOCAL_FILE_VERB_RE = /^(Reading|Read|Editing|Edited|Writing|Wrote|Creating|Created|Deleting|Deleted|Viewing|Viewed|Listing|Listed|Searching|Searched|Analyzing|Analyzed|Checking|Checked)\s+([^\s]+(?:\.[a-zA-Z0-9_-]{1,12}|\/[^\s]*))$/;
  const LOCAL_VERB_MAPS = {
    "zh": {
      Reading: "正在读取", Read: "已读取", Editing: "正在编辑", Edited: "已编辑",
      Writing: "正在写入", Wrote: "已写入", Creating: "正在创建", Created: "已创建",
      Deleting: "正在删除", Deleted: "已删除", Viewing: "正在查看", Viewed: "已查看",
      Listing: "正在列出", Listed: "已列出", Searching: "正在搜索", Searched: "已搜索",
      Analyzing: "正在分析", Analyzed: "已分析", Checking: "正在检查", Checked: "已检查",
      "Running command": "正在运行命令", "Exploring": "正在探索", "Explored": "已探索",
      "Working": "工作中", "Thinking": "思考中", "Compacting": "压缩中"
    },
    "zh-hant": {
      Reading: "正在讀取", Read: "已讀取", Editing: "正在編輯", Edited: "已編輯",
      Writing: "正在寫入", Wrote: "已寫入", Creating: "正在建立", Created: "已建立",
      Deleting: "正在刪除", Deleted: "已刪除", Viewing: "正在檢視", Viewed: "已檢視",
      Listing: "正在列出", Listed: "已列出", Searching: "正在搜尋", Searched: "已搜尋",
      Analyzing: "正在分析", Analyzed: "已分析", Checking: "正在檢查", Checked: "已檢查",
      "Running command": "正在執行指令", "Exploring": "正在探索", "Explored": "已探索",
      "Working": "工作中", "Thinking": "思考中", "Compacting": "壓縮中"
    },
    "ja": {
      Reading: "読み込み中", Read: "読み込み済み", Editing: "編集中", Edited: "編集済み",
      Writing: "書き込み中", Wrote: "書き込み済み", Creating: "作成中", Created: "作成済み",
      Deleting: "削除中", Deleted: "削除済み", Viewing: "表示中", Viewed: "表示済み",
      Listing: "一覧表示中", Listed: "一覧表示済み", Searching: "検索中", Searched: "検索済み",
      Analyzing: "分析中", Analyzed: "分析済み", Checking: "確認中", Checked: "確認済み",
      "Running command": "コマンドを実行中", "Exploring": "探索中", "Explored": "探索済み",
      "Working": "作業中", "Thinking": "思考中", "Compacting": "圧縮中"
    }
  };

  function tryLocalToolLabelTranslate(raw, targetLang) {
    const t = String(raw || "").trim();
    if (!t) return null;
    const lowerLang = String(targetLang || "").toLowerCase();
    const mapKey = lowerLang.startsWith("zh-hant") || lowerLang.startsWith("zh-tw") || lowerLang.startsWith("zh-hk")
      ? "zh-hant"
      : (lowerLang.startsWith("zh") ? "zh" : (lowerLang.startsWith("ja") ? "ja" : ""));
    if (!mapKey) return null;
    const dict = LOCAL_VERB_MAPS[mapKey];
    if (dict[t]) return dict[t];
    const m = LOCAL_FILE_VERB_RE.exec(t);
    if (m && dict[m[1]]) {
      return mapKey === "ja" ? (m[2] + " を" + dict[m[1]]) : (dict[m[1]] + " " + m[2]);
    }
    return null;
  }

  function isElementNearViewport(el) {
    if (!el || !el.isConnected || document.visibilityState !== "visible") return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    const vh = window.innerHeight || document.documentElement.clientHeight || 900;
    return rect.bottom >= -140 && rect.top <= vh + 140;
  }

  const RE_TRAILING_ELAPSED = /(\s*·\s*\d+(?:m\s*\d+s|s))$/i;

  function queueInlineTextNode(textNode, sourceModule, kind) {
    if (!textNode || textNode.nodeType !== 3 || !textNode.isConnected) return;
    if (isInsideProtectedTag(textNode)) return;
    const parent = textNode.parentElement;
    if (parent && (parent.classList.contains("sr-only") || parent.getAttribute("aria-hidden") === "true")) return;
    // Wait for Antigravity's ~250ms slot-transition animation ([data-slot]) to settle into the full text node
    if (parent && parent.closest && parent.closest("[data-slot]")) {
      if (!state.slotRetryTimer) {
        state.slotRetryTimer = setTimeout(() => {
          state.slotRetryTimer = null;
          scheduleDomScan();
        }, 280);
      }
      return;
    }

    const raw = textNode.nodeValue || "";
    const rawTrimmed = raw.trim();
    if (!rawTrimmed) return;

    const prev = state.textOrigMap.get(textNode);
    if (prev && raw === prev.tr) {
      return; // Already showing our translation
    }

    let trimmed = rawTrimmed;
    let timerSuffix = "";
    if (kind === "focus" || kind === "tool_title") {
      const mElapsed = RE_TRAILING_ELAPSED.exec(rawTrimmed);
      if (mElapsed && mElapsed.index > 0) {
        trimmed = rawTrimmed.slice(0, mElapsed.index).trim();
        timerSuffix = mElapsed[1];
      }
    }

    const lang = effectiveTargetLang();
    if (!needsTranslation(trimmed, lang)) return;

    // 0ms / 0-token local translation for standard file-verb labels (e.g. "Reading foo.png", "Editing triad.css")
    if (kind === "tool_title" || kind === "focus") {
      const localTr = tryLocalToolLabelTranslate(trimmed, lang);
      if (localTr) {
        applyTranslatedTextNode(textNode, rawTrimmed, localTr + timerSuffix);
        return;
      }
    }

    const ck = getCacheKey(kind, lang, trimmed);
    if (state.cache.has(ck)) {
      applyTranslatedTextNode(textNode, rawTrimmed, state.cache.get(ck) + timerSuffix);
      return;
    }
    const failUntil = state.failedUntil.get(ck) || 0;
    if (Date.now() < failUntil) return;

    const bucketKey = sourceModule + "|" + kind;
    let bucket = state.inlineQueues.get(bucketKey);
    if (!bucket) {
      bucket = new Map();
      state.inlineQueues.set(bucketKey, bucket);
    }
    let set = bucket.get(trimmed);
    if (!set) {
      set = new Set();
      bucket.set(trimmed, set);
    }
    set.add({ node: textNode, rawTrimmed: rawTrimmed, timerSuffix: timerSuffix });

    if (!state.inlineTimer) {
      state.inlineTimer = setTimeout(flushInlineQueues, 140);
    }
  }

  function flushInlineQueues() {
    state.inlineTimer = null;
    if (!state.loaded) return;
    const lang = effectiveTargetLang();
    if (isEnglishTarget(lang)) {
      state.inlineQueues.clear();
      return;
    }

    const entries = Array.from(state.inlineQueues.entries());
    state.inlineQueues.clear();

    for (const [bucketKey, textMap] of entries) {
      const parts = bucketKey.split("|");
      const sourceModule = parts[0];
      const kind = parts[1];
      const batchItems = [];
      const nodesById = new Map();
      let idx = 0;

      for (const [orig, entrySet] of textMap.entries()) {
        const liveEntries = Array.from(entrySet).filter((e) => e && e.node && e.node.isConnected);
        if (!liveEntries.length) continue;
        const ck = getCacheKey(kind, lang, orig);
        if (state.cache.has(ck)) {
          const cached = state.cache.get(ck);
          liveEntries.forEach((e) => applyTranslatedTextNode(e.node, e.rawTrimmed, cached + (e.timerSuffix || "")));
          continue;
        }
        if (state.inFlight.has(ck)) continue;
        state.inFlight.add(ck);
        const id = "i" + (idx++);
        batchItems.push({ id: id, text: orig, ck: ck });
        nodesById.set(id, { orig: orig, ck: ck, entries: liveEntries });
        if (batchItems.length >= 16) break;
      }

      if (!batchItems.length) continue;

      callTranslateAPI(sourceModule, kind, batchItems, false)
        .then((translations) => {
          for (const it of batchItems) {
            state.inFlight.delete(it.ck);
            const tr = translations && translations[it.id];
            const info = nodesById.get(it.id);
            if (tr && tr.trim()) {
              const cleanTr = tr.trim();
              state.cache.set(it.ck, cleanTr);
              if (info) {
                info.entries.forEach((e) => {
                  const cur = (e.node.nodeValue || "").trim();
                  if (cur === e.rawTrimmed || cur.startsWith(info.orig)) {
                    const mCur = RE_TRAILING_ELAPSED.exec(cur);
                    const curSuffix = (mCur && mCur.index > 0) ? mCur[1] : (e.timerSuffix || "");
                    applyTranslatedTextNode(e.node, cur || e.rawTrimmed, cleanTr + curSuffix);
                  }
                });
              }
            } else {
              state.failedUntil.set(it.ck, Date.now() + 60000);
            }
          }
        })
        .catch(() => {
          for (const it of batchItems) {
            state.inFlight.delete(it.ck);
            state.failedUntil.set(it.ck, Date.now() + 30000);
          }
        });
    }
  }

  function collectLeafTextNodes(rootEl) {
    const out = [];
    if (!rootEl) return out;
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue && n.nodeValue.trim()) {
        out.push(n);
      }
    }
    return out;
  }

  function findThinkingPanel(triggerBtn) {
    if (!triggerBtn || triggerBtn.getAttribute("aria-expanded") !== "true") return null;
    // j4 renders trigger button and content region inside the same wrapper div
    let wrapper = triggerBtn.parentElement;
    for (let depth = 0; depth < 3 && wrapper; depth++) {
      const panel = wrapper.querySelector(".cursor-edit, .border-l.border-border");
      if (panel && !triggerBtn.contains(panel)) return panel;
      wrapper = wrapper.parentElement;
    }
    return null;
  }

  function extractThoughtParagraphs(sourceRoot) {
    if (!sourceRoot) return [];
    const blocks = sourceRoot.querySelectorAll("p, li, h1, h2, h3, h4, blockquote");
    const out = [];
    if (blocks.length > 0) {
      blocks.forEach((el) => {
        if (el.closest("pre")) return;
        // Skip parent block if it wraps child blocks we already collect
        if (el.tagName === "LI" && el.querySelector("p")) return;
        const txt = (el.textContent || "").trim();
        if (txt) out.push(txt);
      });
    }
    if (out.length === 0) {
      const raw = (sourceRoot.innerText || sourceRoot.textContent || "").trim();
      if (raw) {
        raw.split(/\n{2,}/).forEach((p) => {
          const t = p.trim();
          if (t) out.push(t);
        });
      }
    }
    return out;
  }

  function ensureThoughtUI(panelEl, autoAllowed, isStreaming) {
    if (!panelEl || !panelEl.isConnected) return;
    const sourceRoot = panelEl.firstElementChild;
    if (!sourceRoot || sourceRoot.getAttribute("data-mgy-ai-ui") === "1") return;

    // Remove any legacy pill bar if present
    const oldBar = panelEl.querySelector(':scope > [data-mgy-thought-bar="1"]');
    if (oldBar) oldBar.remove();

    const lang = effectiveTargetLang();
    const paragraphs = extractThoughtParagraphs(sourceRoot);
    if (!paragraphs.length) return;
    const hasForeign = paragraphs.some((p) => needsTranslation(p, lang));
    if (!hasForeign) return;

    let st = state.thoughtStates.get(panelEl);
    if (!st) {
      st = {
        origSig: "",
        showingTr: false,
        inFlightSet: new Set(),
        sealedTimer: null,
        tailTimer: null,
        userToggledOriginal: false
      };
      state.thoughtStates.set(panelEl, st);
    }

    let trBody = panelEl.querySelector(':scope > [data-mgy-thought-body="1"]');
    if (!trBody) {
      trBody = document.createElement("div");
      trBody.setAttribute("data-mgy-thought-body", "1");
      trBody.setAttribute("data-mgy-ai-ui", "1");
      trBody.style.cssText = "display:none;font-size:13px;line-height:1.65;white-space:pre-wrap;word-break:break-word;";
      // Silent double-click peek to toggle original/translated without cluttering UI with buttons
      const togglePeek = (ev) => {
        if (!st.showingTr && !paragraphs.some((p) => state.cache.has(getCacheKey("thought", lang, p)))) return;
        ev.stopPropagation();
        st.userToggledOriginal = !st.userToggledOriginal;
        st.showingTr = !st.userToggledOriginal;
        renderThoughtView(panelEl, sourceRoot, st, trBody);
      };
      trBody.addEventListener("dblclick", togglePeek);
      sourceRoot.addEventListener("dblclick", togglePeek);
      panelEl.appendChild(trBody);
    }

    const sig = lang + "::" + paragraphs.join("\n\n");
    const changed = sig !== st.origSig;
    if (changed) {
      st.origSig = sig;
    }

    // Progressive in-place render: as soon as any paragraph is cached, display seamlessly without buttons
    const hasAnyCached = paragraphs.some((p) => needsTranslation(p, lang) && state.cache.has(getCacheKey("thought", lang, p)));
    if (hasAnyCached && autoAllowed && !st.userToggledOriginal) {
      st.showingTr = true;
      renderThoughtView(panelEl, sourceRoot, st, trBody);
    }

    if (!autoAllowed || st.userToggledOriginal) {
      renderThoughtView(panelEl, sourceRoot, st, trBody);
      return;
    }

    // Split into sealed (completed) paragraphs vs actively-streaming tail paragraph
    const sealedEnd = (isStreaming && paragraphs.length > 1) ? paragraphs.length - 1 : (isStreaming ? 0 : paragraphs.length);
    const uncachedSealed = [];
    for (let i = 0; i < sealedEnd; i++) {
      const p = paragraphs[i];
      if (!needsTranslation(p, lang)) continue;
      const ck = getCacheKey("thought", lang, p);
      if (!state.cache.has(ck) && !st.inFlightSet.has(ck) && Date.now() >= (state.failedUntil.get(ck) || 0)) {
        uncachedSealed.push({ idx: i, text: p, ck: ck });
      }
    }

    // 1. Sealed / finished paragraphs translate IMMEDIATELY (~80ms)
    if (uncachedSealed.length > 0 && !st.sealedTimer) {
      st.sealedTimer = setTimeout(() => {
        st.sealedTimer = null;
        if (panelEl.isConnected && document.visibilityState === "visible" && !st.userToggledOriginal) {
          triggerThoughtParagraphBatch(panelEl, sourceRoot, st, trBody, uncachedSealed, "desktop.thought_expand");
        }
      }, 80);
    }

    // 2. Actively-streaming tail paragraph translates on a steady throttle (~950ms) so continuous token
    //    streaming never starves translation indefinitely while avoiding per-token API churn.
    if (isStreaming && paragraphs.length > 0) {
      const tailIdx = paragraphs.length - 1;
      const tailText = paragraphs[tailIdx];
      if (tailText.length >= 24 && needsTranslation(tailText, lang)) {
        const tailCk = getCacheKey("thought", lang, tailText);
        if (!state.cache.has(tailCk) && !st.inFlightSet.has(tailCk) && Date.now() >= (state.failedUntil.get(tailCk) || 0)) {
          if (!st.tailTimer) {
            st.tailTimer = setTimeout(() => {
              st.tailTimer = null;
              if (!panelEl.isConnected || document.visibilityState !== "visible" || st.userToggledOriginal) return;
              const latestParas = extractThoughtParagraphs(sourceRoot);
              if (!latestParas.length) return;
              const latestIdx = latestParas.length - 1;
              const latestText = latestParas[latestIdx];
              if (!needsTranslation(latestText, lang)) return;
              const latestCk = getCacheKey("thought", lang, latestText);
              if (state.cache.has(latestCk) || st.inFlightSet.has(latestCk)) return;
              triggerThoughtParagraphBatch(panelEl, sourceRoot, st, trBody, [{ idx: latestIdx, text: latestText, ck: latestCk }], "desktop.thought_expand");
            }, 950);
          }
        }
      }
    }
  }

  function renderThoughtView(panelEl, sourceRoot, st, trBody) {
    if (!panelEl || !sourceRoot || !trBody) return;
    const lang = effectiveTargetLang();
    const paragraphs = extractThoughtParagraphs(sourceRoot);
    const hasAnyCached = paragraphs.some((p) => needsTranslation(p, lang) && state.cache.has(getCacheKey("thought", lang, p)));

    if (st.showingTr && hasAnyCached && !st.userToggledOriginal) {
      trBody.textContent = "";
      paragraphs.forEach((p, i) => {
        const ck = getCacheKey("thought", lang, p);
        const tr = state.cache.get(ck) || p;
        const pEl = document.createElement("p");
        pEl.style.cssText = i === paragraphs.length - 1 ? "margin:0;" : "margin:0 0 8px 0;";
        pEl.textContent = tr;
        trBody.appendChild(pEl);
      });
      sourceRoot.style.display = "none";
      trBody.style.display = "block";
    } else {
      sourceRoot.style.display = "";
      trBody.style.display = "none";
    }
  }

  async function triggerThoughtParagraphBatch(panelEl, sourceRoot, st, trBody, entries, sourceModule) {
    if (!entries || !entries.length) return;
    const items = [];
    const ckById = new Map();
    entries.forEach((e, i) => {
      if (state.cache.has(e.ck) || st.inFlightSet.has(e.ck)) return;
      st.inFlightSet.add(e.ck);
      const id = "p" + i;
      items.push({ id: id, text: e.text });
      ckById.set(id, e.ck);
    });
    if (!items.length) return;

    try {
      for (let off = 0; off < items.length; off += 16) {
        const chunk = items.slice(off, off + 16);
        const translations = await callTranslateAPI(sourceModule, "thought", chunk, false);
        for (const it of chunk) {
          const ck = ckById.get(it.id);
          const tr = translations && translations[it.id];
          if (tr && tr.trim()) {
            state.cache.set(ck, tr.trim());
          } else {
            state.failedUntil.set(ck, Date.now() + 45000);
          }
        }
      }
      if (!st.userToggledOriginal) {
        st.showingTr = true;
      }
    } catch (_) {
      for (const it of items) {
        state.failedUntil.set(ckById.get(it.id), Date.now() + 30000);
      }
    } finally {
      for (const it of items) {
        st.inFlightSet.delete(ckById.get(it.id));
      }
      if (panelEl.isConnected) {
        renderThoughtView(panelEl, sourceRoot, st, trBody);
      }
    }
  }

  let scanScheduled = false;
  function scheduleDomScan() {
    if (scanScheduled) return;
    scanScheduled = true;
    requestAnimationFrame(() => {
      scanScheduled = false;
      runDomScan();
    });
  }

  function runDomScan() {
    if (!state.loaded) return;
    if (document.visibilityState !== "visible") return;
    const lang = effectiveTargetLang();
    if (isEnglishTarget(lang)) return;

    const userRecentlyActive = (Date.now() - state.lastUserActivityAt) < 120000;

    // 0. Live Focus / status rows rendered below the thinking drawer or at turn root
    //    (e.g. [data-testid="agent-loading"] sits outside [data-step-rows] inside [data-testid="agent-response"])
    if (state.prefs.focusTranslateEnabled || state.prefs.stepDetailTranslateEnabled) {
      document.querySelectorAll('[data-testid="agent-loading"], [data-testid="ephemeral-tool-status"], [data-testid="side-question-tool-status"], [data-testid="side-question-waiting-status"]').forEach((bar) => {
        if (!isElementNearViewport(bar)) return;
        collectLeafTextNodes(bar).forEach((tn) => {
          queueInlineTextNode(tn, "desktop.focus_live", "focus");
        });
      });
    }

    const containers = document.querySelectorAll("[data-step-rows]");

    containers.forEach((root) => {
      // 1. Step Plan checklist items (only near viewport to avoid off-screen API burn)
      if (state.prefs.stepPlanTranslateEnabled) {
        root.querySelectorAll('[data-testid="step-plan-item"]').forEach((li) => {
          if (!isElementNearViewport(li)) return;
          collectLeafTextNodes(li).forEach((tn) => {
            queueInlineTextNode(tn, "desktop.step_plan", "step_plan");
          });
        });
      }

      // 2. Collapsible summary headers & inline single-step headers ONLY (never expanded tool outputs or live elapsed timer!)
      if (state.prefs.stepDetailTranslateEnabled || state.prefs.focusTranslateEnabled) {
        root.querySelectorAll('[data-testid="tool-group-collapsible"], [data-testid="worked-for-collapsible"], [data-testid="progress-updates-collapsible"], [data-testid="subagent-group-collapsible"]').forEach((btn) => {
          if (!isElementNearViewport(btn)) return;
          collectLeafTextNodes(btn).forEach((tn) => {
            if (tn.parentElement && tn.parentElement.closest('[data-testid="tool-group-elapsed"]')) return;
            queueInlineTextNode(tn, "desktop.tool_group", "tool_title");
          });
        });
        root.querySelectorAll(":scope > div > .group.flex.w-full.min-w-0.items-center.min-h-8").forEach((row) => {
          if (!isElementNearViewport(row)) return;
          collectLeafTextNodes(row).forEach((tn) => {
            if (tn.parentElement && tn.parentElement.closest('[data-testid="tool-group-elapsed"], [data-screenshot-volatile]')) return;
            queueInlineTextNode(tn, "desktop.step_header", "tool_title");
          });
        });
      }

      // 4. Thinking collapsible (LAZY ON USER EXPAND, or live in-viewport only while user is actively viewing)
      root.querySelectorAll('[data-testid="thinking-collapsible-trigger"]').forEach((btn) => {
        if (btn.getAttribute("aria-expanded") === "true") {
          const panel = findThinkingPanel(btn);
          if (panel) {
            const userClicked = state.userExpandedTriggers.has(btn);
            const inView = isElementNearViewport(panel);
            const trigTxt = (btn.textContent || "").trim();
            const isStreaming = /思考中|思考\s*\d|Thinking/i.test(trigTxt);
            const autoAllowed = !!state.prefs.stepDetailTranslateEnabled && (userClicked || (inView && userRecentlyActive));
            ensureThoughtUI(panel, autoAllowed, isStreaming);
          }
        }
      });

      // 5. Artifact cards, browser subagent steps, and English agent reply prose blocks near viewport
      const anyContentOn = !!(state.prefs.stepDetailTranslateEnabled || state.prefs.focusTranslateEnabled || state.prefs.stepPlanTranslateEnabled || state.prefs.titleTranslateEnabled);
      if (anyContentOn) {
        root.querySelectorAll('[data-testid="bubble-artifact-card"], [data-testid="artifact-card"]').forEach((card) => {
          if (!isElementNearViewport(card)) return;
          collectLeafTextNodes(card).forEach((tn) => {
            queueInlineTextNode(tn, "desktop.artifact_card", "artifact");
          });
        });

        root.querySelectorAll('[data-testid="browser-subagent-step"], [data-testid="browser-subagent-thinking"], [data-testid="subagent-node"]').forEach((node) => {
          if (!isElementNearViewport(node)) return;
          collectLeafTextNodes(node).forEach((tn) => {
            queueInlineTextNode(tn, "desktop.subagent_step", "subagent");
          });
        });

        // Translate sealed English agent reply prose blocks (skipping code blocks & actively streaming tail bubble)
        const allBubbles = Array.from(root.querySelectorAll('[data-testid="agent-message-bubble"]'));
        const turnHost = root.closest('[data-testid="agent-response"]') || root;
        const hasActiveTurnSpinner = !!turnHost.querySelector('[data-testid="agent-loading"], [data-testid="ephemeral-tool-status"], [data-testid="tool-group-elapsed"]');
        allBubbles.forEach((bubble, bIdx) => {
          if (!isElementNearViewport(bubble)) return;
          const isActivelyStreamingTail = hasActiveTurnSpinner && bIdx === allBubbles.length - 1 && !bubble.nextElementSibling;
          if (isActivelyStreamingTail) return;
          bubble.querySelectorAll("p, li, h1, h2, h3, h4, blockquote, td, th").forEach((blk) => {
            if (blk.closest('pre, code, [data-testid="bubble-artifact-card"], [data-testid="artifact-card"]')) return;
            collectLeafTextNodes(blk).forEach((tn) => {
              queueInlineTextNode(tn, "desktop.agent_reply", "prose");
            });
          });
        });
      }
    });

    // 6. Top-right Overview panel: subagents, deliverables, goals, and background task labels (skipping shell commands)
    const anyOverviewOn = !!(state.prefs.stepDetailTranslateEnabled || state.prefs.focusTranslateEnabled || state.prefs.stepPlanTranslateEnabled || state.prefs.titleTranslateEnabled);
    if (anyOverviewOn) {
      const ov = document.querySelector('[data-testid="overview-panel"], [data-testid="overview-panel-host"]');
      if (ov && isElementNearViewport(ov)) {
        ov.querySelectorAll('[data-testid="subagent-node"], [data-testid="doc-row-title"], [data-testid="overview-goals-body"]').forEach((el) => {
          collectLeafTextNodes(el).forEach((tn) => {
            queueInlineTextNode(tn, "desktop.overview", "title");
          });
        });
        ov.querySelectorAll('[data-testid="running-items-tasks"]').forEach((el) => {
          collectLeafTextNodes(el).forEach((tn) => {
            if (tn.parentElement && tn.parentElement.closest('[data-testid="background-task-command"]')) return;
            queueInlineTextNode(tn, "desktop.overview_tasks", "task");
          });
        });
      }
    }
  }

  // ---- Desktop Sidebar Footer Widgets (Quota Card + Dedicated AI Translate Row) & Modal UI ----

  const QUOTA_COLLAPSE_KEY = "mgy_desktop_quota_collapsed";
  const quotaState = {
    groups: [],
    loading: false,
    error: "",
    lastFetchedAt: 0,
    collapsed: (() => {
      try { return localStorage.getItem(QUOTA_COLLAPSE_KEY) === "1"; } catch (_) { return false; }
    })()
  };

  const QL = IS_EN ? {
    title: "Model Quota",
    titleShort: "Quota",
    refresh: "Refresh quota",
    loading: "Loading quota...",
    unavailable: "Quota unavailable",
    w5h: "5h",
    wWeek: "Week",
    engineOff: "Off",
    engineUnset: "Unset",
    engineBuiltin: "Built-in"
  } : IS_JA ? {
    title: "残りクォータ",
    titleShort: "残枠",
    refresh: "クォータを更新",
    loading: "読み込み中...",
    unavailable: "取得できません",
    w5h: "5h",
    wWeek: "週",
    engineOff: "オフ",
    engineUnset: "未設定",
    engineBuiltin: "内蔵"
  } : IS_ZH_HANT ? {
    title: "模型剩餘額度",
    titleShort: "額度",
    refresh: "重新整理額度",
    loading: "載入額度中...",
    unavailable: "暫無額度資料",
    w5h: "5時",
    wWeek: "每週",
    engineOff: "已關閉",
    engineUnset: "未設定",
    engineBuiltin: "內建"
  } : {
    title: "模型剩余额度",
    titleShort: "额度",
    refresh: "刷新配额",
    loading: "加载额度中...",
    unavailable: "暂无额度数据",
    w5h: "5小时",
    wWeek: "每周",
    engineOff: "已关闭",
    engineUnset: "未配置",
    engineBuiltin: "内置"
  };

  function shortEngineTag() {
    const anyOn = !!(state.prefs.titleTranslateEnabled || state.prefs.stepPlanTranslateEnabled || state.prefs.focusTranslateEnabled || state.prefs.stepDetailTranslateEnabled || state.prefs.chapterTitleTranslateEnabled || state.prefs.nextPromptEnabled);
    if (!anyOn) return QL.engineOff;
    if (!state.usingCustomEngine) {
      return String(state.prefs.engineMode || "").toLowerCase() === "builtin" ? QL.engineBuiltin : QL.engineUnset;
    }
    const base = String(state.prefs.customBaseUrl || "").toLowerCase();
    const mdl = String(state.prefs.customModel || state.modelName || "");
    if (base.includes("deepseek") || mdl.toLowerCase().includes("deepseek")) return "DeepSeek";
    if (base.includes("openrouter")) return "OpenRouter";
    if (base.includes("dashscope") || mdl.toLowerCase().includes("qwen")) return "Qwen";
    if (base.includes("siliconflow")) return "SiliconFlow";
    if (base.includes("127.0.0.1") || base.includes("localhost")) return "Ollama";
    if (state.prefs.engineMode === "anthropic") return "Claude";
    if (state.prefs.engineMode === "gemini") return "Gemini";
    return mdl ? mdl.slice(0, 12) : "Custom";
  }

  function updateFooterButtonDot() {
    const dot = document.getElementById("mgy-desktop-ai-dot");
    const btn = document.getElementById("mgy-desktop-ai-btn");
    const tag = document.getElementById("mgy-desktop-ai-tag");
    if (!dot || !btn) return;
    const anyOn = !!(state.prefs.titleTranslateEnabled || state.prefs.stepPlanTranslateEnabled || state.prefs.focusTranslateEnabled || state.prefs.stepDetailTranslateEnabled || state.prefs.chapterTitleTranslateEnabled || state.prefs.nextPromptEnabled);
    const isBuiltin = String(state.prefs.engineMode || "").toLowerCase() === "builtin";
    dot.style.background = !anyOn ? "#64748b" : (state.usingCustomEngine ? "#22c55e" : (isBuiltin ? "#38bdf8" : "#f59e0b"));
    if (tag) tag.textContent = shortEngineTag();
    btn.title = L.modalTitle + (state.modelName ? (" (" + state.modelName + ")") : "");
  }

  function shortGroupName(rawName) {
    const s = String(rawName || "").trim();
    if (/gemini/i.test(s)) return "Gemini";
    if (/claude/i.test(s) && /gpt/i.test(s)) return "Claude / GPT";
    if (/claude/i.test(s)) return "Claude";
    if (/gpt/i.test(s)) return "GPT";
    return s.replace(/模型群$/, "").trim() || s;
  }

  function formatShortCountdown(resetTimeIso) {
    if (!resetTimeIso) return "";
    const ts = Date.parse(resetTimeIso);
    if (!Number.isFinite(ts)) return "";
    const nowMs = window.__mgyServerNow ? window.__mgyServerNow() : Date.now();
    const diffSec = Math.max(0, Math.floor((ts - nowMs) / 1000));
    if (diffSec < 60) return "";
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const uDay = IS_EN ? "d" : (IS_JA ? "日" : "天");
    const uHour = IS_EN ? "h" : (IS_JA ? "時間" : (IS_ZH_HANT ? "時" : "时"));
    const uMin = IS_EN ? "m" : "分";
    if (days > 0) return days + uDay + (hours > 0 ? (hours + uHour) : "");
    if (hours > 0) return hours + uHour + (mins > 0 ? (mins + uMin) : "");
    return mins + uMin;
  }

  function quotaBarColor(pct) {
    if (pct <= 15) return "#ef4444";
    if (pct < 40) return "#f59e0b";
    return "#22c55e";
  }

  function renderQuotaCard() {
    const body = document.getElementById("mgy-desktop-quota-body");
    const summary = document.getElementById("mgy-desktop-quota-summary");
    const titleEl = document.getElementById("mgy-desktop-quota-title");
    const refreshBtn = document.getElementById("mgy-desktop-quota-refresh");
    if (!body) return;

    if (titleEl) {
      titleEl.textContent = quotaState.collapsed ? QL.titleShort : QL.title;
      titleEl.title = QL.title;
    }

    if (refreshBtn) {
      refreshBtn.style.opacity = quotaState.loading ? "0.4" : "0.72";
      refreshBtn.disabled = !!quotaState.loading;
    }

    const groups = Array.isArray(quotaState.groups) ? quotaState.groups : [];

    // Compact single-line summary in header when collapsed (never wraps title or truncates percentages)
    if (summary) {
      summary.textContent = "";
      if (quotaState.collapsed && groups.length) {
        const items = [];
        groups.forEach((g) => {
          const buckets = Array.isArray(g.buckets) ? g.buckets : [];
          const weekly = buckets.find((b) => String(b.window || b.bucketId || "").toLowerCase().includes("week"));
          const fiveH = buckets.find((b) => String(b.window || b.bucketId || "").toLowerCase().includes("5h"));
          const pick = weekly || fiveH || buckets[0];
          if (pick && typeof pick.remainingFraction === "number") {
            const pct = Math.max(0, Math.min(100, Math.round(pick.remainingFraction * 100)));
            const label = shortGroupName(g.displayName).split(" ")[0];
            items.push({ label: label, pct: pct });
          }
        });
        items.forEach((it, idx) => {
          if (idx > 0) {
            const sep = document.createElement("span");
            sep.style.cssText = "opacity:0.45;margin:0 2px;";
            sep.textContent = "·";
            summary.appendChild(sep);
          }
          const grpSpan = document.createElement("span");
          grpSpan.style.cssText = "display:inline-flex;align-items:center;gap:2px;white-space:nowrap;";
          const nameEl = document.createElement("span");
          nameEl.style.cssText = "opacity:0.72;";
          nameEl.textContent = it.label;
          const pctEl = document.createElement("span");
          pctEl.style.cssText = `font-weight:600;color:${it.pct <= 15 ? "#ef4444" : (it.pct < 40 ? "#f59e0b" : "inherit")};opacity:${it.pct <= 15 ? "1" : "0.9"};`;
          pctEl.textContent = it.pct + "%";
          grpSpan.appendChild(nameEl);
          grpSpan.appendChild(pctEl);
          summary.appendChild(grpSpan);
        });
        summary.style.display = items.length ? "inline-flex" : "none";
      } else {
        summary.style.display = "none";
      }
    }

    body.style.display = quotaState.collapsed ? "none" : "flex";
    body.textContent = "";

    if (!groups.length) {
      const empty = document.createElement("div");
      empty.style.cssText = "font-size:11px;opacity:0.55;padding:2px 0;";
      empty.textContent = quotaState.loading ? QL.loading : (quotaState.error || QL.unavailable);
      body.appendChild(empty);
      return;
    }

    groups.forEach((g) => {
      const buckets = Array.isArray(g.buckets) ? g.buckets : [];
      if (!buckets.length) return;

      const grpWrap = document.createElement("div");
      grpWrap.style.cssText = "display:flex;flex-direction:column;gap:4px;";
      if (g.description) grpWrap.title = g.description;

      const gTitle = document.createElement("div");
      gTitle.style.cssText = "font-size:11px;font-weight:600;opacity:0.78;display:flex;align-items:center;justify-content:space-between;";
      gTitle.textContent = shortGroupName(g.displayName);
      grpWrap.appendChild(gTitle);

      // Show 5h first then weekly (or preserve order if custom)
      const ordered = buckets.slice().sort((a, b) => {
        const aw = String(a.window || a.bucketId || "").toLowerCase();
        const bw = String(b.window || b.bucketId || "").toLowerCase();
        const ar = aw.includes("5h") ? 0 : (aw.includes("week") ? 1 : 2);
        const br = bw.includes("5h") ? 0 : (bw.includes("week") ? 1 : 2);
        return ar - br;
      });

      ordered.forEach((bk) => {
        const frac = typeof bk.remainingFraction === "number" ? bk.remainingFraction : 0;
        const pct = Math.max(0, Math.min(100, Math.round(frac * 100)));
        const win = String(bk.window || bk.bucketId || "").toLowerCase();
        const winLabel = win.includes("5h") ? QL.w5h : (win.includes("week") ? QL.wWeek : (bk.displayName || win));
        const cd = pct < 100 ? formatShortCountdown(bk.resetTime) : "";
        const color = quotaBarColor(pct);

        const row = document.createElement("div");
        row.style.cssText = "display:flex;align-items:center;gap:6px;font-size:11px;line-height:1.15;";
        if (bk.description) row.title = (g.description ? g.description + "\n" : "") + bk.description;

        const lbl = document.createElement("span");
        lbl.style.cssText = "flex:0 0 34px;opacity:0.68;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
        lbl.textContent = winLabel;

        const track = document.createElement("div");
        track.style.cssText = "flex:1 1 auto;height:5px;border-radius:999px;background:rgba(148,163,184,0.22);overflow:hidden;";
        const fill = document.createElement("div");
        fill.style.cssText = `height:100%;width:${pct}%;border-radius:999px;background:${color};transition:width 260ms ease;`;
        track.appendChild(fill);

        const val = document.createElement("span");
        val.style.cssText = `flex:0 0 auto;min-width:30px;text-align:right;font-variant-numeric:tabular-nums;font-weight:600;color:${pct <= 15 ? "#ef4444" : "inherit"};opacity:${pct <= 15 ? "1" : "0.86"};`;
        val.textContent = pct + "%";

        row.appendChild(lbl);
        row.appendChild(track);
        row.appendChild(val);

        if (cd) {
          const cdEl = document.createElement("span");
          cdEl.style.cssText = "flex:0 0 auto;font-size:10px;opacity:0.5;font-variant-numeric:tabular-nums;";
          cdEl.textContent = cd;
          row.appendChild(cdEl);
        }

        grpWrap.appendChild(row);
      });

      body.appendChild(grpWrap);
    });
  }

  async function fetchQuotaSummary(forceRefresh) {
    if (quotaState.loading) return;
    quotaState.loading = true;
    quotaState.error = "";
    renderQuotaCard();
    try {
      const res = await fetch("/exa.language_server_pb.LanguageServerService/RetrieveUserQuotaSummary", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "Connect-Protocol-Version": "1"
        },
        body: JSON.stringify({ forceRefresh: !!forceRefresh })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      const groups = data && data.response && Array.isArray(data.response.groups) ? data.response.groups : [];
      quotaState.groups = groups;
      quotaState.lastFetchedAt = Date.now();
    } catch (_) {
      if (!quotaState.groups.length) quotaState.error = QL.unavailable;
    } finally {
      quotaState.loading = false;
      renderQuotaCard();
    }
  }
  window.__mgyRefreshSidebarQuota = () => fetchQuotaSummary(true);

  function mountFooterButton() {
    if (document.getElementById("mgy-desktop-sidebar-extras")) return true;
    const row = document.getElementById("mgy-desktop-footer-row");
    if (!row || !row.parentElement) return false;

    const extras = document.createElement("div");
    extras.id = "mgy-desktop-sidebar-extras";
    extras.setAttribute("data-mgy-ai-ui", "1");
    extras.style.cssText = "display:flex;flex-direction:column;gap:4px;width:100%;margin-bottom:4px;user-select:none;";

    // 1. Model Remaining Quota Card (right above AI Translate & System Settings)
    const quotaCard = document.createElement("div");
    quotaCard.id = "mgy-desktop-quota-card";
    quotaCard.style.cssText = "border:1px solid rgba(148,163,184,0.18);border-radius:10px;padding:7px 9px;background:rgba(148,163,184,0.05);display:flex;flex-direction:column;gap:6px;";

    const qHdr = document.createElement("div");
    qHdr.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:4px;min-height:20px;flex-wrap:nowrap;";

    const qTitleBtn = document.createElement("button");
    qTitleBtn.type = "button";
    qTitleBtn.style.cssText = "display:flex;align-items:center;gap:4px;min-width:0;flex:1 1 auto;background:transparent;border:none;padding:0;color:inherit;cursor:pointer;text-align:left;font-size:11.5px;font-weight:600;opacity:0.88;white-space:nowrap;overflow:hidden;";
    const qChevron = document.createElement("span");
    qChevron.id = "mgy-desktop-quota-chevron";
    qChevron.style.cssText = "flex:0 0 auto;opacity:0.65;transition:transform 160ms ease;display:inline-flex;align-items:center;justify-content:center;";
    qChevron.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
    if (quotaState.collapsed) qChevron.style.transform = "rotate(-90deg)";
    const qTitleTxt = document.createElement("span");
    qTitleTxt.id = "mgy-desktop-quota-title";
    qTitleTxt.style.cssText = "flex:0 0 auto;white-space:nowrap;";
    qTitleTxt.textContent = quotaState.collapsed ? QL.titleShort : QL.title;
    const qSummary = document.createElement("span");
    qSummary.id = "mgy-desktop-quota-summary";
    qSummary.style.cssText = "font-size:10.5px;font-weight:500;margin-left:auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;align-items:center;font-variant-numeric:tabular-nums;display:none;";
    qTitleBtn.appendChild(qChevron);
    qTitleBtn.appendChild(qTitleTxt);
    qTitleBtn.appendChild(qSummary);
    qTitleBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      quotaState.collapsed = !quotaState.collapsed;
      try { localStorage.setItem(QUOTA_COLLAPSE_KEY, quotaState.collapsed ? "1" : "0"); } catch (_) {}
      qChevron.style.transform = quotaState.collapsed ? "rotate(-90deg)" : "";
      renderQuotaCard();
    });

    const qRefresh = document.createElement("button");
    qRefresh.id = "mgy-desktop-quota-refresh";
    qRefresh.type = "button";
    qRefresh.title = QL.refresh;
    qRefresh.style.cssText = "flex:0 0 auto;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;background:transparent;border:none;color:var(--secondary-foreground,inherit);opacity:0.78;cursor:pointer;padding:0;border-radius:6px;line-height:1;transition:background 120ms ease,color 120ms ease,opacity 120ms ease;";
    qRefresh.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`;
    qRefresh.addEventListener("mouseenter", () => { qRefresh.style.opacity = "1"; qRefresh.style.color = "var(--foreground,inherit)"; qRefresh.style.background = "var(--secondary,rgba(148,163,184,0.14))"; });
    qRefresh.addEventListener("mouseleave", () => { qRefresh.style.opacity = "0.78"; qRefresh.style.color = "var(--secondary-foreground,inherit)"; qRefresh.style.background = "transparent"; });
    qRefresh.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      fetchQuotaSummary(true);
    });

    qHdr.appendChild(qTitleBtn);
    qHdr.appendChild(qRefresh);

    const qBody = document.createElement("div");
    qBody.id = "mgy-desktop-quota-body";
    qBody.style.cssText = "display:flex;flex-direction:column;gap:7px;";

    quotaCard.appendChild(qHdr);
    quotaCard.appendChild(qBody);

    // 2. Dedicated Full-Width AI Translate Row (sits cleanly above System Settings, zero crowding!)
    const btn = document.createElement("button");
    btn.id = "mgy-desktop-ai-btn";
    btn.type = "button";
    btn.style.cssText = "width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;background:transparent;color:inherit;opacity:0.86;border:none;border-radius:8px;padding:6px 10px;font-size:13px;line-height:1.25;cursor:pointer;text-align:left;transition:background 120ms ease,opacity 120ms ease;";

    const leftWrap = document.createElement("span");
    leftWrap.style.cssText = "display:inline-flex;align-items:center;gap:8px;min-width:0;";
    leftWrap.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto;opacity:0.82;"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>`;
    const txt = document.createElement("span");
    txt.textContent = L.btnLabel;
    leftWrap.appendChild(txt);

    const rightWrap = document.createElement("span");
    rightWrap.style.cssText = "display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;font-size:11px;opacity:0.72;";
    const dot = document.createElement("span");
    dot.id = "mgy-desktop-ai-dot";
    dot.style.cssText = "width:6px;height:6px;border-radius:999px;background:#64748b;display:inline-block;";
    const tag = document.createElement("span");
    tag.id = "mgy-desktop-ai-tag";
    tag.textContent = shortEngineTag();
    rightWrap.appendChild(dot);
    rightWrap.appendChild(tag);

    btn.appendChild(leftWrap);
    btn.appendChild(rightWrap);
    btn.addEventListener("mouseenter", () => { btn.style.opacity = "1"; btn.style.background = "rgba(148,163,184,0.12)"; });
    btn.addEventListener("mouseleave", () => { btn.style.opacity = "0.86"; btn.style.background = "transparent"; });
    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      openModal();
    });

    extras.appendChild(quotaCard);
    extras.appendChild(btn);
    row.parentElement.insertBefore(extras, row);

    updateFooterButtonDot();
    renderQuotaCard();
    if (!quotaState.lastFetchedAt || Date.now() - quotaState.lastFetchedAt > 180000) {
      fetchQuotaSummary(false);
    }
    return true;
  }

  function isDarkTheme() {
    const html = document.documentElement;
    if (html.classList.contains("dark")) return true;
    const cs = getComputedStyle(document.body).backgroundColor || "";
    const m = cs.match(/\d+/g);
    if (m && m.length >= 3) {
      return (Number(m[0]) + Number(m[1]) + Number(m[2])) / 3 < 128;
    }
    return true;
  }

  function ensureModalStyles() {
    if (document.getElementById("mgy-desktop-ai-styles")) return;
    const style = document.createElement("style");
    style.id = "mgy-desktop-ai-styles";
    style.textContent = `
      #mgy-ai-backdrop { position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,0.58);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px; }
      #mgy-ai-modal { width:min(760px,96vw);max-height:88vh;border-radius:14px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,0.45);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:13px; }
      #mgy-ai-modal.dark { background:#18181b;color:#f4f4f5;border:1px solid rgba(255,255,255,0.12); }
      #mgy-ai-modal.light { background:#ffffff;color:#18181b;border:1px solid rgba(0,0,0,0.12); }
      .mgy-ai-hdr { display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid rgba(148,163,184,0.18); }
      .mgy-ai-tabs { display:flex;gap:6px;padding:10px 18px 0;border-bottom:1px solid rgba(148,163,184,0.16); }
      .mgy-ai-tab { background:transparent;border:none;color:inherit;opacity:0.65;padding:8px 12px;cursor:pointer;font-size:13px;font-weight:500;border-bottom:2px solid transparent; }
      .mgy-ai-tab.active { opacity:1;border-bottom-color:#38bdf8; }
      .mgy-ai-body { padding:16px 18px;overflow-y:auto;flex:1 1 auto;display:flex;flex-direction:column;gap:14px; }
      .mgy-ai-card { border:1px solid rgba(148,163,184,0.2);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:10px; }
      .mgy-ai-row { display:flex;align-items:center;justify-content:space-between;gap:12px; }
      .mgy-ai-label { font-weight:500;font-size:13px; }
      .mgy-ai-sub { font-size:11.5px;opacity:0.65;margin-top:2px;line-height:1.4; }
      .mgy-ai-input, .mgy-ai-select { width:100%;box-sizing:border-box;padding:7px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.3);background:rgba(148,163,184,0.08);color:inherit;font-size:12.5px;outline:none; }
      .mgy-ai-input:focus, .mgy-ai-select:focus { border-color:#38bdf8; }
      .mgy-ai-chips { display:flex;flex-wrap:wrap;gap:6px; }
      .mgy-ai-chip { padding:3px 9px;border-radius:999px;border:1px solid rgba(148,163,184,0.3);background:rgba(148,163,184,0.09);color:inherit;font-size:11.5px;cursor:pointer; }
      .mgy-ai-chip.active { border-color:#38bdf8;background:rgba(56,189,248,0.18);color:#38bdf8; }
      .mgy-ai-btn { padding:7px 13px;border-radius:8px;border:1px solid rgba(148,163,184,0.3);background:rgba(148,163,184,0.12);color:inherit;font-size:12.5px;font-weight:500;cursor:pointer; }
      .mgy-ai-btn.primary { background:#2563eb;border-color:#2563eb;color:#ffffff; }
      .mgy-ai-btn.danger { color:#f87171;border-color:rgba(248,113,113,0.4); }
      .mgy-ai-btn:disabled { opacity:0.5;cursor:not-allowed; }
      .mgy-ai-log-item { border:1px solid rgba(148,163,184,0.18);border-radius:8px;padding:9px 11px;display:flex;flex-direction:column;gap:5px;font-size:12px; }
      .mgy-ai-badge { display:inline-block;padding:1px 6px;border-radius:5px;font-size:10.5px;font-weight:600; }
      .mgy-ai-badge.ok { background:rgba(34,197,94,0.16);color:#22c55e; }
      .mgy-ai-badge.cache { background:rgba(56,189,248,0.16);color:#38bdf8; }
      .mgy-ai-badge.err { background:rgba(248,113,113,0.18);color:#f87171; }
      .mgy-ai-badge.skip { background:rgba(148,163,184,0.18);color:#94a3b8; }
      .mgy-ai-badge.mod { background:rgba(168,85,247,0.16);color:#c084fc;font-family:ui-monospace,SFMono-Regular,Menlo,monospace; }
      .mgy-ai-sample { font-size:11.5px;background:rgba(148,163,184,0.08);border-radius:6px;padding:5px 8px;line-height:1.45;word-break:break-word; }
    `;
    document.head.appendChild(style);
  }

  function openModal() {
    ensureModalStyles();
    closeModal();
    state.modalOpen = true;
    state.pendingClearKey = false;

    const backdrop = document.createElement("div");
    backdrop.id = "mgy-ai-backdrop";
    backdrop.setAttribute("data-mgy-ai-ui", "1");
    backdrop.addEventListener("click", (ev) => {
      if (ev.target === backdrop) closeModal();
    });

    const modal = document.createElement("div");
    modal.id = "mgy-ai-modal";
    modal.className = isDarkTheme() ? "dark" : "light";

    const hdr = document.createElement("div");
    hdr.className = "mgy-ai-hdr";
    const titleWrap = document.createElement("div");
    titleWrap.innerHTML = `<div style="font-weight:600;font-size:15px;">${escHtml(L.modalTitle)}</div><div id="mgy-ai-active-engine-sub" style="font-size:11.5px;opacity:0.65;margin-top:2px;"></div>`;
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "mgy-ai-btn";
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", closeModal);
    hdr.appendChild(titleWrap);
    hdr.appendChild(closeBtn);

    const tabs = document.createElement("div");
    tabs.className = "mgy-ai-tabs";
    const tabSettings = document.createElement("button");
    tabSettings.type = "button";
    tabSettings.className = "mgy-ai-tab" + (state.activeTab === "settings" ? " active" : "");
    tabSettings.textContent = L.tabSettings;
    const tabLogs = document.createElement("button");
    tabLogs.type = "button";
    tabLogs.className = "mgy-ai-tab" + (state.activeTab === "logs" ? " active" : "");
    tabLogs.textContent = L.tabLogs;

    const body = document.createElement("div");
    body.className = "mgy-ai-body";
    body.id = "mgy-ai-modal-body";

    tabSettings.addEventListener("click", () => {
      state.activeTab = "settings";
      tabSettings.classList.add("active");
      tabLogs.classList.remove("active");
      renderModalBody(body);
    });
    tabLogs.addEventListener("click", () => {
      state.activeTab = "logs";
      tabLogs.classList.add("active");
      tabSettings.classList.remove("active");
      renderModalBody(body);
    });

    tabs.appendChild(tabSettings);
    tabs.appendChild(tabLogs);
    modal.appendChild(hdr);
    modal.appendChild(tabs);
    modal.appendChild(body);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    loadPrefs().then(() => {
      const sub = document.getElementById("mgy-ai-active-engine-sub");
      if (sub) sub.textContent = state.modelName ? ("当前引擎：" + state.modelName + " · 目标语言：" + effectiveTargetLang()) : "";
      if (state.modalOpen) renderModalBody(body);
    });
    renderModalBody(body);
  }

  function closeModal() {
    state.modalOpen = false;
    const existing = document.getElementById("mgy-ai-backdrop");
    if (existing) existing.remove();
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function effectiveEngineDisplayLabel(forNextPrompt) {
    if (forNextPrompt) {
      const npMode = String(state.prefs.nextPromptEngineMode || "").toLowerCase();
      if (!npMode || npMode === "inherit") return effectiveEngineDisplayLabel(false);
      if (state.nextPromptUsingCustomEngine) return state.nextPromptModelName || QL.engineUnset;
      if (npMode === "builtin") return state.nextPromptModelName || QL.engineBuiltin;
      return QL.engineUnset;
    }
    if (state.usingCustomEngine) return state.modelName || QL.engineUnset;
    if (String(state.prefs.engineMode || "").toLowerCase() === "builtin") return state.modelName || QL.engineBuiltin;
    return QL.engineUnset;
  }

  function renderModalBody(body) {
    if (!body) return;
    body.textContent = "";
    const sub = document.getElementById("mgy-ai-active-engine-sub");
    if (sub) {
      sub.textContent = effectiveEngineDisplayLabel(false) + " · " + effectiveTargetLang();
    }
    if (state.activeTab === "logs") {
      renderLogsTab(body);
    } else {
      renderSettingsTab(body);
    }
  }

  function renderSettingsTab(body) {
    // 1. Toggles Card
    const card1 = document.createElement("div");
    card1.className = "mgy-ai-card";
    card1.innerHTML = `<div style="font-weight:600;font-size:12.5px;opacity:0.8;">${escHtml(L.secToggles)}</div>`;

    const toggleDefs = [
      ["titleTranslateEnabled", L.tTitle, L.tTitleSub],
      ["stepPlanTranslateEnabled", L.tStepPlan, L.tStepPlanSub],
      ["focusTranslateEnabled", L.tFocus, L.tFocusSub],
      ["stepDetailTranslateEnabled", L.tDetail, L.tDetailSub],
      ["chapterTitleTranslateEnabled", L.tChapter, L.tChapterSub],
      ["nextPromptEnabled", L.tNextPrompt, L.tNextPromptSub]
    ];

    toggleDefs.forEach(([key, title, subText]) => {
      const row = document.createElement("label");
      row.className = "mgy-ai-row";
      row.style.cursor = "pointer";
      const left = document.createElement("div");
      left.innerHTML = `<div class="mgy-ai-label">${escHtml(title)}</div><div class="mgy-ai-sub">${escHtml(subText)}</div>`;
      const chk = document.createElement("input");
      chk.type = "checkbox";
      chk.checked = !!state.prefs[key];
      chk.style.cssText = "width:17px;height:17px;cursor:pointer;flex:0 0 auto;";
      chk.addEventListener("change", async () => {
        const patch = {};
        patch[key] = chk.checked;
        await savePrefsPatch(patch);
        state.cache.clear();
        scheduleDomScan();
      });
      row.appendChild(left);
      row.appendChild(chk);
      card1.appendChild(row);
    });

    // Target language selector
    const langRow = document.createElement("div");
    langRow.className = "mgy-ai-row";
    const langLeft = document.createElement("div");
    langLeft.className = "mgy-ai-label";
    langLeft.textContent = L.tLang;
    const langSel = document.createElement("select");
    langSel.className = "mgy-ai-select";
    langSel.style.width = "200px";
    [
      ["", "跟随系统 / 自动"],
      ["zh-Hans", "简体中文 (zh-Hans)"],
      ["zh-Hant", "繁體中文 (zh-Hant)"],
      ["ja", "日本語 (ja)"],
      ["ko", "한국어 (ko)"],
      ["en", "English (en)"]
    ].forEach(([val, label]) => {
      const o = document.createElement("option");
      o.value = val;
      o.textContent = label;
      langSel.appendChild(o);
    });
    langSel.value = state.prefs.titleTranslateLang || "";
    langSel.addEventListener("change", async () => {
      await savePrefsPatch({ titleTranslateLang: langSel.value });
      state.cache.clear();
      scheduleDomScan();
    });
    langRow.appendChild(langLeft);
    langRow.appendChild(langSel);
    card1.appendChild(langRow);
    body.appendChild(card1);

    // 2. Engine Card (Supports independent Translation vs Next-Prompt engine configuration)
    const card2 = document.createElement("div");
    card2.className = "mgy-ai-card";
    const card2Header = document.createElement("div");
    card2Header.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;";
    card2Header.innerHTML = `<div style="font-weight:600;font-size:12.5px;opacity:0.8;">${escHtml(L.secEngine)}</div>`;

    const targetTabs = document.createElement("div");
    targetTabs.className = "mgy-ai-chips";
    [
      ["translate", L.engineTabTranslate],
      ["next_prompt", L.engineTabNextPrompt]
    ].forEach(([tKey, tLabel]) => {
      const tb = document.createElement("button");
      tb.type = "button";
      tb.className = "mgy-ai-chip" + (state.engineTarget === tKey ? " active" : "");
      tb.textContent = tLabel;
      tb.addEventListener("click", () => {
        if (state.engineTarget === tKey) return;
        state.engineTarget = tKey;
        state.pendingClearKey = false;
        body.textContent = "";
        renderSettingsTab(body);
      });
      targetTabs.appendChild(tb);
    });
    card2Header.appendChild(targetTabs);
    card2.appendChild(card2Header);

    const isNP = state.engineTarget === "next_prompt";
    const baseProviders = state.providers.length ? state.providers : [
      { id: "openai", name: IS_EN ? "OpenAI-Compatible API" : (IS_JA ? "OpenAI 互換 API" : (IS_ZH_HANT ? "OpenAI 相容介面" : "OpenAI 兼容接口")), defaultBaseUrl: "https://api.openai.com/v1", defaultModel: "gpt-4o-mini", requiresApiKey: true, supportsModelFetch: true, endpointPresets: [
        { id: "deepseek", label: "DeepSeek", baseUrl: "https://api.deepseek.com/v1", defaultModel: "deepseek-chat" }
      ] },
      { id: "builtin", name: IS_EN ? "Antigravity Built-in" : (IS_JA ? "Antigravity 内蔵" : (IS_ZH_HANT ? "Antigravity 內建" : "Antigravity 内置")), defaultModel: "gemini-3.5-flash-lite", requiresApiKey: false }
    ];
    const providers = isNP
      ? [{ id: "inherit", name: L.optInheritTranslate, requiresApiKey: false }].concat(baseProviders)
      : baseProviders;

    let curMode = isNP
      ? (state.prefs.nextPromptEngineMode || "inherit").toLowerCase()
      : (state.prefs.engineMode || "openai").toLowerCase();
    const provSel = document.createElement("select");
    provSel.className = "mgy-ai-select";
    providers.forEach((p) => {
      const o = document.createElement("option");
      o.value = p.id;
      o.textContent = p.name || p.id;
      provSel.appendChild(o);
    });
    provSel.value = providers.some((p) => p.id === curMode) ? curMode : (isNP ? "inherit" : "openai");

    const activeEffectiveLabel = effectiveEngineDisplayLabel(isNP);
    const provRow = document.createElement("div");
    provRow.innerHTML = `<div class="mgy-ai-sub" style="margin-bottom:4px;display:flex;justify-content:space-between;gap:8px;"><span>${escHtml(L.provider)}</span><span style="opacity:0.85;">${escHtml(activeEffectiveLabel)}</span></div>`;
    provRow.appendChild(provSel);
    card2.appendChild(provRow);

    const customWrap = document.createElement("div");
    customWrap.style.cssText = "display:flex;flex-direction:column;gap:10px;";

    const presetsWrap = document.createElement("div");
    const baseInput = document.createElement("input");
    baseInput.className = "mgy-ai-input";
    baseInput.value = isNP ? (state.prefs.nextPromptCustomBaseUrl || "") : (state.prefs.customBaseUrl || "");
    const keyInput = document.createElement("input");
    keyInput.className = "mgy-ai-input";
    keyInput.type = "password";
    keyInput.autocomplete = "off";
    const keyInfoRow = document.createElement("div");
    keyInfoRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;font-size:11.5px;opacity:0.75;margin-top:4px;";
    const modelInput = document.createElement("input");
    modelInput.className = "mgy-ai-input";
    modelInput.value = isNP ? (state.prefs.nextPromptCustomModel || "") : (state.prefs.customModel || "");
    const recChipsWrap = document.createElement("div");
    recChipsWrap.className = "mgy-ai-chips";
    recChipsWrap.style.cssText = "display:none;margin-top:8px;";
    const remoteModelsWrap = document.createElement("div");
    remoteModelsWrap.style.cssText = "display:none;flex-direction:column;gap:6px;margin-top:10px;padding:8px 10px;border-radius:8px;border:1px solid rgba(148,163,184,0.18);background:rgba(148,163,184,0.05);";

    function syncModelChipActiveStates() {
      const curModel = (modelInput.value || "").trim();
      recChipsWrap.querySelectorAll("button[data-model-id]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-model-id") === curModel);
      });
      remoteModelsWrap.querySelectorAll("button[data-model-id]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-model-id") === curModel);
      });
    }

    function currentSpec() {
      return providers.find((p) => p.id === provSel.value) || providers[0];
    }

    function currentSavedMaskedKey(spec) {
      if (!spec || spec.id === "builtin" || spec.id === "inherit") return "";
      const rawUrl = (baseInput.value || "").trim() || spec.defaultBaseUrl || "";
      try {
        const u = new URL(rawUrl);
        let port = u.port;
        if ((u.protocol === "https:" && port === "443") || (u.protocol === "http:" && port === "80")) port = "";
        const slot = spec.id + "|" + u.protocol + "//" + u.hostname.toLowerCase() + (port ? ":" + port : "");
        if (state.savedKeySlots && state.savedKeySlots[slot]) return state.savedKeySlots[slot];
      } catch (_) {}
      if (isNP) return state.nextPromptHasCustomApiKey ? state.nextPromptMaskedApiKey : "";
      return state.hasCustomApiKey ? state.maskedApiKey : "";
    }

    function syncCustomFields(fromProviderChange) {
      const spec = currentSpec();
      const isNonCustom = !spec || spec.id === "builtin" || spec.id === "inherit";
      customWrap.style.display = isNonCustom ? "none" : "flex";
      if (isNonCustom) return;
      if (fromProviderChange) {
        baseInput.value = spec.defaultBaseUrl || "";
        modelInput.value = spec.defaultModel || "";
        remoteModelsWrap.textContent = "";
        remoteModelsWrap.style.display = "none";
      }
      baseInput.placeholder = spec.defaultBaseUrl || "";
      const savedMasked = !state.pendingClearKey ? currentSavedMaskedKey(spec) : "";
      keyInput.placeholder = savedMasked ? (L.apiKeySaved + savedMasked) : (spec.keyPlaceholder || "API Key");
      modelInput.placeholder = spec.defaultModel || "";

      presetsWrap.textContent = "";
      if (Array.isArray(spec.endpointPresets) && spec.endpointPresets.length) {
        presetsWrap.style.display = "block";
        const lbl = document.createElement("div");
        lbl.className = "mgy-ai-sub";
        lbl.style.marginBottom = "4px";
        lbl.textContent = L.presets;
        presetsWrap.appendChild(lbl);
        const chips = document.createElement("div");
        chips.className = "mgy-ai-chips";
        spec.endpointPresets.forEach((ep) => {
          const c = document.createElement("button");
          c.type = "button";
          c.className = "mgy-ai-chip" + ((baseInput.value || "").trim() === ep.baseUrl ? " active" : "");
          c.textContent = ep.label;
          c.addEventListener("click", () => {
            baseInput.value = ep.baseUrl;
            if (!modelInput.value.trim() || spec.endpointPresets.some((x) => x.defaultModel === modelInput.value.trim())) {
              modelInput.value = ep.defaultModel || "";
            }
            remoteModelsWrap.textContent = "";
            remoteModelsWrap.style.display = "none";
            syncCustomFields(false);
          });
          chips.appendChild(c);
        });
        presetsWrap.appendChild(chips);
      } else {
        presetsWrap.style.display = "none";
      }

      keyInfoRow.textContent = "";
      if (savedMasked) {
        keyInfoRow.style.display = "flex";
        const s = document.createElement("span");
        s.textContent = L.apiKeySaved + savedMasked;
        const clr = document.createElement("button");
        clr.type = "button";
        clr.className = "mgy-ai-chip";
        clr.textContent = L.apiKeyClear;
        clr.addEventListener("click", () => {
          state.pendingClearKey = true;
          keyInput.value = "";
          syncCustomFields(false);
        });
        keyInfoRow.appendChild(s);
        keyInfoRow.appendChild(clr);
      } else {
        keyInfoRow.style.display = "none";
      }

      recChipsWrap.textContent = "";
      if (Array.isArray(spec.recommendedModels) && spec.recommendedModels.length) {
        recChipsWrap.style.display = "flex";
        spec.recommendedModels.forEach((mId) => {
          const c = document.createElement("button");
          c.type = "button";
          c.setAttribute("data-model-id", mId);
          c.className = "mgy-ai-chip" + (modelInput.value.trim() === mId ? " active" : "");
          c.textContent = mId;
          c.addEventListener("click", () => {
            modelInput.value = mId;
            syncModelChipActiveStates();
          });
          recChipsWrap.appendChild(c);
        });
      } else {
        recChipsWrap.style.display = "none";
      }
      syncModelChipActiveStates();
    }

    const baseGroup = document.createElement("div");
    baseGroup.innerHTML = `<div class="mgy-ai-sub" style="margin-bottom:4px;">${escHtml(L.baseUrl)}</div>`;
    baseGroup.appendChild(baseInput);

    const keyGroup = document.createElement("div");
    keyGroup.innerHTML = `<div class="mgy-ai-sub" style="margin-bottom:4px;">${escHtml(L.apiKey)}</div>`;
    keyGroup.appendChild(keyInput);
    keyGroup.appendChild(keyInfoRow);

    baseInput.addEventListener("input", () => {
      remoteModelsWrap.textContent = "";
      remoteModelsWrap.style.display = "none";
      syncCustomFields(false);
    });
    modelInput.addEventListener("input", () => {
      syncModelChipActiveStates();
    });

    const modelGroup = document.createElement("div");
    const modelHdr = document.createElement("div");
    modelHdr.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;";
    modelHdr.innerHTML = `<span class="mgy-ai-sub" style="margin-top:0;">${escHtml(L.modelId)}</span>`;
    const fetchBtn = document.createElement("button");
    fetchBtn.type = "button";
    fetchBtn.className = "mgy-ai-chip";
    fetchBtn.textContent = L.fetchModels;
    fetchBtn.addEventListener("click", async () => {
      fetchBtn.disabled = true;
      fetchBtn.textContent = L.fetching;
      remoteModelsWrap.textContent = "";
      remoteModelsWrap.style.display = "none";
      try {
        const res = await fetch("/gateway/ai-assist/models", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            engineMode: provSel.value,
            customBaseUrl: baseInput.value.trim(),
            customApiKey: keyInput.value.trim()
          })
        });
        const data = await res.json();
        const models = Array.isArray(data.models) ? data.models : [];
        remoteModelsWrap.style.display = "flex";
        if (data.error) {
          remoteModelsWrap.innerHTML = `<span style="color:#f87171;font-size:11.5px;">${escHtml(data.error)}</span>`;
        } else if (!models.length) {
          remoteModelsWrap.innerHTML = `<span class="mgy-ai-sub" style="margin-top:0;">${IS_EN ? "No models returned" : (IS_JA ? "モデルが返されませんでした" : (IS_ZH_HANT ? "未傳回模型" : "未返回模型"))}</span>`;
        } else {
          const shown = models.slice(0, 60);
          const cap = document.createElement("div");
          cap.className = "mgy-ai-sub";
          cap.style.cssText = "margin-top:0;font-size:11px;opacity:0.72;";
          cap.textContent = IS_EN
            ? `Fetched models (${models.length})`
            : (IS_JA ? `取得したモデル (${models.length})` : (IS_ZH_HANT ? `已取得的模型 (${models.length})` : `已获取的模型 (${models.length})`));
          const listBox = document.createElement("div");
          listBox.className = "mgy-ai-chips";
          listBox.style.cssText = "max-height:132px;overflow-y:auto;padding-top:2px;";
          shown.forEach((m) => {
            const c = document.createElement("button");
            c.type = "button";
            c.setAttribute("data-model-id", m.id);
            c.className = "mgy-ai-chip" + (modelInput.value.trim() === m.id ? " active" : "");
            c.textContent = m.id;
            c.addEventListener("click", () => {
              modelInput.value = m.id;
              syncModelChipActiveStates();
            });
            listBox.appendChild(c);
          });
          remoteModelsWrap.appendChild(cap);
          remoteModelsWrap.appendChild(listBox);
        }
      } catch (err) {
        remoteModelsWrap.style.display = "flex";
        remoteModelsWrap.innerHTML = `<span style="color:#f87171;font-size:11.5px;">${escHtml(err.message)}</span>`;
      } finally {
        fetchBtn.disabled = false;
        fetchBtn.textContent = L.fetchModels;
      }
    });
    modelHdr.appendChild(fetchBtn);
    modelGroup.appendChild(modelHdr);
    modelGroup.appendChild(modelInput);
    modelGroup.appendChild(recChipsWrap);
    modelGroup.appendChild(remoteModelsWrap);

    customWrap.appendChild(presetsWrap);
    customWrap.appendChild(baseGroup);
    customWrap.appendChild(keyGroup);
    customWrap.appendChild(modelGroup);
    card2.appendChild(customWrap);

    provSel.addEventListener("change", () => syncCustomFields(true));
    syncCustomFields(false);

    // Actions row + result feedback
    const feedback = document.createElement("div");
    feedback.style.cssText = "font-size:12px;line-height:1.45;min-height:18px;";

    const actRow = document.createElement("div");
    actRow.style.cssText = "display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px;";

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "mgy-ai-btn primary";
    saveBtn.textContent = L.saveBtn;
    saveBtn.addEventListener("click", async () => {
      saveBtn.disabled = true;
      feedback.textContent = "";
      try {
        const mode = provSel.value;
        let patch;
        if (isNP) {
          const isNonCustom = mode === "inherit" || mode === "builtin";
          patch = {
            nextPromptEngineMode: mode === "inherit" ? "" : mode,
            nextPromptCustomBaseUrl: isNonCustom ? "" : baseInput.value.trim(),
            nextPromptCustomModel: isNonCustom ? "" : modelInput.value.trim()
          };
          if (state.pendingClearKey) {
            patch.nextPromptCustomApiKey = "";
          } else if (keyInput.value.trim()) {
            patch.nextPromptCustomApiKey = keyInput.value.trim();
          }
        } else {
          patch = {
            engineMode: mode,
            customBaseUrl: mode === "builtin" ? "" : baseInput.value.trim(),
            customModel: mode === "builtin" ? "" : modelInput.value.trim()
          };
          if (state.pendingClearKey) {
            patch.customApiKey = "";
          } else if (keyInput.value.trim()) {
            patch.customApiKey = keyInput.value.trim();
          }
        }
        await savePrefsPatch(patch);
        state.pendingClearKey = false;
        keyInput.value = "";
        if (!isNP) state.cache.clear();
        syncCustomFields(false);
        const effName = isNP ? state.nextPromptModelName : state.modelName;
        feedback.style.color = "#22c55e";
        feedback.textContent = "✓ " + L.savedOk + (effName ? (" (" + effName + ")") : "");
        if (!isNP) scheduleDomScan();
      } catch (err) {
        feedback.style.color = "#f87171";
        feedback.textContent = "✗ " + err.message;
      } finally {
        saveBtn.disabled = false;
      }
    });

    const testBtn = document.createElement("button");
    testBtn.type = "button";
    testBtn.className = "mgy-ai-btn";
    testBtn.textContent = isNP ? L.testPromptBtn : L.testBtn;
    testBtn.addEventListener("click", async () => {
      testBtn.disabled = true;
      testBtn.textContent = L.testing;
      feedback.style.color = "inherit";
      feedback.textContent = "";
      const t0 = performance.now();
      try {
        if (isNP) {
          const res = await fetch("/gateway/ai-assist/prefs", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ testConnection: true, testTarget: "next_prompt" })
          });
          const data = await res.json();
          applyStatusPayload(data);
          const ms = data.testLatencyMs || Math.round(performance.now() - t0);
          if (data.testOk) {
            feedback.style.color = "#22c55e";
            feedback.textContent = `✓ (${ms}ms) ${data.testMessage || state.nextPromptModelName || "OK"}`;
          } else {
            feedback.style.color = "#f87171";
            feedback.textContent = `✗ (${ms}ms) ${data.testMessage || "Test failed"}`;
          }
        } else {
          const sample = "Reading configuration files and verifying step translation.";
          const out = await callTranslateAPI("desktop.settings_test", "thought", [{ id: "t1", text: sample }], true);
          const ms = Math.round(performance.now() - t0);
          const tr = out && out.t1;
          if (tr) {
            feedback.style.color = "#22c55e";
            feedback.textContent = `✓ (${ms}ms · ${state.modelName || "engine"}) ${tr}`;
          } else {
            feedback.style.color = "#f59e0b";
            feedback.textContent = `(${ms}ms) 未返回译文，请切到「${L.tabLogs}」查看详细原因。`;
          }
        }
      } catch (err) {
        feedback.style.color = "#f87171";
        feedback.textContent = "✗ " + err.message;
      } finally {
        testBtn.disabled = false;
        testBtn.textContent = isNP ? L.testPromptBtn : L.testBtn;
      }
    });

    actRow.appendChild(saveBtn);
    actRow.appendChild(testBtn);
    card2.appendChild(actRow);
    card2.appendChild(feedback);
    body.appendChild(card2);
  }

  async function savePrefsPatch(patch) {
    const res = await fetch("/gateway/ai-assist/prefs", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(txt || ("HTTP " + res.status));
    }
    const data = await res.json();
    applyStatusPayload(data);
    updateFooterButtonDot();
    const sub = document.getElementById("mgy-ai-active-engine-sub");
    if (sub) sub.textContent = effectiveEngineDisplayLabel(false) + " · " + effectiveTargetLang();
    try { window.dispatchEvent(new CustomEvent("mgy-ai-prefs-updated", { detail: state.prefs })); } catch (_) {}
  }

  function renderLogsTab(body) {
    const controls = document.createElement("div");
    controls.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;";

    const statusSel = document.createElement("select");
    statusSel.className = "mgy-ai-select";
    statusSel.style.width = "140px";
    [
      ["", L.logsStatusAll],
      ["error", L.logsStatusErr],
      ["cache_hit", L.logsStatusCache]
    ].forEach(([v, l]) => {
      const o = document.createElement("option");
      o.value = v;
      o.textContent = l;
      statusSel.appendChild(o);
    });
    statusSel.value = state.logStatusFilter;

    const btnWrap = document.createElement("div");
    btnWrap.style.cssText = "display:flex;gap:6px;";
    const refreshBtn = document.createElement("button");
    refreshBtn.type = "button";
    refreshBtn.className = "mgy-ai-btn";
    refreshBtn.textContent = L.logsRefresh;
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "mgy-ai-btn danger";
    clearBtn.textContent = L.logsClear;
    btnWrap.appendChild(refreshBtn);
    btnWrap.appendChild(clearBtn);
    controls.appendChild(statusSel);
    controls.appendChild(btnWrap);

    const chipsWrap = document.createElement("div");
    chipsWrap.className = "mgy-ai-chips";

    const listWrap = document.createElement("div");
    listWrap.style.cssText = "display:flex;flex-direction:column;gap:8px;";

    const note = document.createElement("div");
    note.className = "mgy-ai-sub";
    note.textContent = L.logsNote;

    body.appendChild(controls);
    body.appendChild(chipsWrap);
    body.appendChild(listWrap);
    body.appendChild(note);

    async function loadLogs() {
      listWrap.innerHTML = `<div class="mgy-ai-sub">Loading...</div>`;
      const params = new URLSearchParams({ limit: "100" });
      if (state.logModuleFilter) params.set("module", state.logModuleFilter);
      if (state.logStatusFilter) params.set("status", state.logStatusFilter);
      try {
        const res = await fetch("/gateway/ai-assist/logs?" + params.toString(), { credentials: "same-origin" });
        const data = await res.json();
        chipsWrap.textContent = "";
        const allChip = document.createElement("button");
        allChip.type = "button";
        allChip.className = "mgy-ai-chip" + (!state.logModuleFilter ? " active" : "");
        allChip.textContent = `${L.logsFilterAll} (${data.total || 0})`;
        allChip.addEventListener("click", () => {
          state.logModuleFilter = "";
          loadLogs();
        });
        chipsWrap.appendChild(allChip);

        const byMod = data.byModule || {};
        Object.keys(byMod).sort().forEach((mod) => {
          const c = document.createElement("button");
          c.type = "button";
          c.className = "mgy-ai-chip" + (state.logModuleFilter === mod ? " active" : "");
          c.textContent = `${mod} (${byMod[mod]})`;
          c.addEventListener("click", () => {
            state.logModuleFilter = mod;
            loadLogs();
          });
          chipsWrap.appendChild(c);
        });

        listWrap.textContent = "";
        const entries = Array.isArray(data.entries) ? data.entries : [];
        if (!entries.length) {
          listWrap.innerHTML = `<div class="mgy-ai-sub" style="padding:16px 0;text-align:center;">${escHtml(L.logsEmpty)}</div>`;
          return;
        }
        entries.forEach((e) => {
          const item = document.createElement("div");
          item.className = "mgy-ai-log-item";
          const stClass = e.status === "ok" || e.status === "fallback_ok" ? "ok" : (e.status === "cache_hit" ? "cache" : (e.status === "error" ? "err" : "skip"));
          const timeStr = e.timestamp ? new Date(e.timestamp).toLocaleTimeString() : "";
          const metaParts = [
            e.client || "gateway",
            e.model || e.provider || "",
            e.durationMs != null ? (e.durationMs + "ms") : "",
            `译 ${e.translated || 0}/${e.requested || 0}` + (e.cacheHits ? ` (缓存 ${e.cacheHits})` : "")
          ].filter(Boolean);

          item.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span class="mgy-ai-badge mod">${escHtml(e.module || e.category || "")}</span>
                <span class="mgy-ai-badge ${stClass}">${escHtml(e.status || "")}</span>
                ${e.kind ? `<span class="mgy-ai-sub">${escHtml(e.kind)}</span>` : ""}
              </div>
              <span class="mgy-ai-sub">${escHtml(timeStr)}</span>
            </div>
            <div class="mgy-ai-sub">${escHtml(metaParts.join(" · "))}</div>
            ${e.error ? `<div style="color:#f87171;font-size:11.5px;">${escHtml(e.error)}</div>` : ""}
          `;
          if (Array.isArray(e.samples) && e.samples.length) {
            e.samples.forEach((sm) => {
              const sEl = document.createElement("div");
              sEl.className = "mgy-ai-sample";
              sEl.innerHTML = `<div style="opacity:0.7;">${escHtml(sm.source || "")}</div>` +
                (sm.translated ? `<div style="margin-top:2px;">→ ${escHtml(sm.translated)}</div>` : "");
              item.appendChild(sEl);
            });
          }
          listWrap.appendChild(item);
        });
      } catch (err) {
        listWrap.innerHTML = `<div style="color:#f87171;">${escHtml(err.message)}</div>`;
      }
    }

    statusSel.addEventListener("change", () => {
      state.logStatusFilter = statusSel.value;
      loadLogs();
    });
    refreshBtn.addEventListener("click", loadLogs);
    clearBtn.addEventListener("click", async () => {
      await fetch("/gateway/ai-assist/logs", { method: "DELETE", credentials: "same-origin" });
      state.logModuleFilter = "";
      loadLogs();
    });
    loadLogs();
  }

  // ---- New Project: Create New Folder Enhancement (backed by /gateway/fs/dirs & /gateway/fs/mkdir) ----

  const NF = IS_EN ? {
    btn: "New Folder",
    pickerBtn: "+ New folder here",
    parentLabel: "Parent folder",
    nameLabel: "New folder name",
    namePh: "e.g. my-new-project",
    createAndAdd: "Create & Add",
    createAndSelect: "Create & Select",
    creating: "Creating...",
    cancel: "Cancel",
    emptyErr: "Please enter a folder name.",
    failed: "Failed to create folder."
  } : IS_JA ? {
    btn: "新規フォルダ",
    pickerBtn: "+ この場所に新規フォルダを作成",
    parentLabel: "親ディレクトリ",
    nameLabel: "フォルダ名",
    namePh: "例: my-new-project",
    createAndAdd: "作成して追加",
    createAndSelect: "作成して選択",
    creating: "作成中...",
    cancel: "キャンセル",
    emptyErr: "フォルダ名を入力してください。",
    failed: "フォルダの作成に失敗しました。"
  } : IS_ZH_HANT ? {
    btn: "新建資料夾",
    pickerBtn: "+ 在目前目錄新建資料夾",
    parentLabel: "上級目錄",
    nameLabel: "新資料夾名稱",
    namePh: "例如：my-new-project",
    createAndAdd: "建立並新增",
    createAndSelect: "建立並選擇",
    creating: "建立中...",
    cancel: "取消",
    emptyErr: "請輸入資料夾名稱。",
    failed: "建立資料夾失敗。"
  } : {
    btn: "新建文件夹",
    pickerBtn: "+ 在当前目录新建文件夹",
    parentLabel: "上级目录",
    nameLabel: "新文件夹名称",
    namePh: "例如：my-new-project",
    createAndAdd: "创建并添加",
    createAndSelect: "创建并选择",
    creating: "创建中...",
    cancel: "取消",
    emptyErr: "请输入文件夹名称。",
    failed: "创建文件夹失败。"
  };

  let cachedFsDirs = null;
  let autoSelectingFolder = false;

  async function fetchRecommendedDirs() {
    if (cachedFsDirs && Date.now() - cachedFsDirs.ts < 30000) return cachedFsDirs.data;
    const res = await fetch("/gateway/fs/dirs", { credentials: "same-origin" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    cachedFsDirs = { ts: Date.now(), data: data };
    return data;
  }

  async function createLocalFolder(parentPath, name) {
    const res = await fetch("/gateway/fs/mkdir", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parentPath: parentPath, name: name })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) {
      throw new Error(data.error || ("HTTP " + res.status));
    }
    return data.path || (parentPath.replace(/\/+$/, "") + "/" + name);
  }

  function setNativeInputValue(inputEl, val) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(inputEl, val);
    inputEl.dispatchEvent(new Event("input", { bubbles: true }));
    inputEl.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function findFolderPickerOverlay() {
    const overlays = document.querySelectorAll("div");
    for (let i = overlays.length - 1; i >= 0; i--) {
      const el = overlays[i];
      const cls = typeof el.className === "string" ? el.className : "";
      if (!cls.includes("z-[5100]")) continue;
      const inp = el.querySelector("input");
      if (inp && !inp.closest('[data-mgy-ai-ui="1"]')) {
        return { overlay: el, input: inp };
      }
    }
    return null;
  }

  function findPickerConfirmButton(overlay) {
    if (!overlay) return null;
    const btns = overlay.querySelectorAll("button");
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i];
      if (b.closest('[data-mgy-ai-ui="1"]')) continue;
      const t = (b.textContent || "").trim();
      if (t === "确定" || t === "確定" || t === "決定" || t === "OK") return b;
    }
    return null;
  }

  function selectCreatedFolderViaPicker(addBtn, createdPath) {
    return new Promise((resolve) => {
      autoSelectingFolder = true;
      addBtn.click();
      const startedAt = Date.now();
      const poll = () => {
        const found = findFolderPickerOverlay();
        if (found) {
          const confirmBtn = findPickerConfirmButton(found.overlay);
          if (confirmBtn) {
            found.overlay.style.opacity = "0";
            found.overlay.style.pointerEvents = "none";
            setNativeInputValue(found.input, createdPath);
            setTimeout(() => {
              confirmBtn.click();
              setTimeout(() => {
                autoSelectingFolder = false;
                resolve(true);
              }, 120);
            }, 60);
            return;
          }
        }
        if (Date.now() - startedAt > 2600) {
          autoSelectingFolder = false;
          resolve(false);
          return;
        }
        requestAnimationFrame(poll);
      };
      requestAnimationFrame(poll);
    });
  }

  function mountNewFolderInProjectStep() {
    const stepEl = document.querySelector('[data-testid="project-folder-selection-step"]');
    if (!stepEl) return;
    const addBtn = stepEl.querySelector('[data-testid="project-add-folder-button"]');
    if (!addBtn || !addBtn.parentElement) return;
    const btnRow = addBtn.parentElement;
    const outerCol = btnRow.parentElement;
    if (!outerCol) return;

    const isCloud = /Add Resource|添加资源/i.test(addBtn.textContent || "");
    const existingBtn = btnRow.querySelector('[data-mgy-new-folder-btn="1"]');
    const existingPanel = outerCol.querySelector('[data-mgy-new-folder-panel="1"]');
    if (isCloud) {
      if (existingBtn) existingBtn.style.display = "none";
      if (existingPanel) existingPanel.style.display = "none";
      return;
    }
    if (existingBtn) {
      existingBtn.style.display = "inline-flex";
      return;
    }

    const nfBtn = document.createElement("button");
    nfBtn.type = "button";
    nfBtn.setAttribute("data-mgy-new-folder-btn", "1");
    nfBtn.setAttribute("data-mgy-ai-ui", "1");
    nfBtn.className = addBtn.className;
    nfBtn.style.cssText = "border-left:1px solid rgba(148,163,184,0.22);display:inline-flex;align-items:center;justify-content:center;gap:6px;";
    nfBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto;"><path d="M12 10v6"/><path d="M9 13h6"/><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg><span>${escHtml(NF.btn)}</span>`;

    const panel = document.createElement("div");
    panel.setAttribute("data-mgy-new-folder-panel", "1");
    panel.setAttribute("data-mgy-ai-ui", "1");
    panel.style.cssText = "display:none;flex-direction:column;gap:8px;padding:10px 12px;border-top:1px solid rgba(148,163,184,0.2);background:rgba(148,163,184,0.06);font-size:12px;";
    panel.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:4px;">
        <div style="opacity:0.72;font-size:11px;">${escHtml(NF.parentLabel)}</div>
        <div data-nf-chips style="display:flex;flex-wrap:wrap;gap:5px;"></div>
        <input data-nf-parent type="text" style="width:100%;box-sizing:border-box;padding:5px 8px;border-radius:6px;border:1px solid rgba(148,163,184,0.3);background:transparent;color:inherit;font-size:12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;outline:none;" />
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;">
        <div style="opacity:0.72;font-size:11px;">${escHtml(NF.nameLabel)}</div>
        <input data-nf-name type="text" placeholder="${escHtml(NF.namePh)}" style="width:100%;box-sizing:border-box;padding:6px 8px;border-radius:6px;border:1px solid rgba(148,163,184,0.34);background:transparent;color:inherit;font-size:12.5px;outline:none;" />
      </div>
      <div data-nf-err style="display:none;color:#f87171;font-size:11.5px;"></div>
      <div style="display:flex;justify-content:flex-end;gap:6px;">
        <button data-nf-cancel type="button" style="padding:5px 10px;border-radius:6px;border:1px solid rgba(148,163,184,0.28);background:transparent;color:inherit;font-size:12px;cursor:pointer;">${escHtml(NF.cancel)}</button>
        <button data-nf-submit type="button" style="padding:5px 12px;border-radius:6px;border:none;background:#2563eb;color:#ffffff;font-size:12px;font-weight:500;cursor:pointer;">${escHtml(NF.createAndAdd)}</button>
      </div>
    `;

    const chipsEl = panel.querySelector("[data-nf-chips]");
    const parentInp = panel.querySelector("[data-nf-parent]");
    const nameInp = panel.querySelector("[data-nf-name]");
    const errEl = panel.querySelector("[data-nf-err]");
    const cancelBtn = panel.querySelector("[data-nf-cancel]");
    const submitBtn = panel.querySelector("[data-nf-submit]");
    let dirsLoaded = false;

    const loadDirsIntoPanel = async () => {
      if (dirsLoaded && parentInp.value.trim()) return;
      try {
        const d = await fetchRecommendedDirs();
        dirsLoaded = true;
        if (!parentInp.value.trim()) {
          parentInp.value = d.defaultDir || d.currentPath || d.homePath || "";
        }
        chipsEl.textContent = "";
        const recs = Array.isArray(d.recommendedDirs) ? d.recommendedDirs.slice(0, 4) : [];
        recs.forEach((r) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.style.cssText = "padding:2px 7px;border-radius:999px;border:1px solid rgba(148,163,184,0.28);background:rgba(148,163,184,0.08);color:inherit;font-size:11px;cursor:pointer;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
          chip.textContent = r.displayPath || r.name || r.path;
          chip.title = r.path;
          chip.addEventListener("click", (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            parentInp.value = r.path;
            nameInp.focus();
          });
          chipsEl.appendChild(chip);
        });
      } catch (_) {}
    };

    const doSubmit = async () => {
      const name = (nameInp.value || "").trim();
      const parentPath = (parentInp.value || "").trim();
      errEl.style.display = "none";
      if (!name) {
        errEl.textContent = NF.emptyErr;
        errEl.style.display = "block";
        nameInp.focus();
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = NF.creating;
      try {
        const createdPath = await createLocalFolder(parentPath, name);
        panel.style.display = "none";
        nameInp.value = "";
        await selectCreatedFolderViaPicker(addBtn, createdPath);
      } catch (err) {
        errEl.textContent = (err && err.message) || NF.failed;
        errEl.style.display = "block";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = NF.createAndAdd;
      }
    };

    nfBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const open = panel.style.display === "flex";
      panel.style.display = open ? "none" : "flex";
      errEl.style.display = "none";
      if (!open) {
        loadDirsIntoPanel();
        setTimeout(() => nameInp.focus(), 40);
      }
    });
    cancelBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      panel.style.display = "none";
      errEl.style.display = "none";
    });
    submitBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      doSubmit();
    });
    nameInp.addEventListener("keydown", (ev) => {
      ev.stopPropagation();
      if (ev.key === "Enter") {
        ev.preventDefault();
        doSubmit();
      } else if (ev.key === "Escape") {
        ev.preventDefault();
        panel.style.display = "none";
      }
    });
    parentInp.addEventListener("keydown", (ev) => {
      ev.stopPropagation();
      if (ev.key === "Enter") {
        ev.preventDefault();
        nameInp.focus();
      }
    });

    btnRow.appendChild(nfBtn);
    outerCol.appendChild(panel);
  }

  function mountNewFolderInInteractivePicker() {
    if (autoSelectingFolder) return;
    const found = findFolderPickerOverlay();
    if (!found) return;
    const { overlay, input } = found;
    if (overlay.querySelector('[data-mgy-picker-nf="1"]')) return;
    const headerRow = input.closest("div.flex") || input.parentElement;
    if (!headerRow || !headerRow.parentElement) return;

    const strip = document.createElement("div");
    strip.setAttribute("data-mgy-picker-nf", "1");
    strip.setAttribute("data-mgy-ai-ui", "1");
    strip.style.cssText = "display:flex;align-items:center;gap:6px;padding:6px 12px;border-bottom:1px solid rgba(148,163,184,0.18);background:rgba(148,163,184,0.05);font-size:12px;";

    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.style.cssText = "background:transparent;border:none;color:#60a5fa;cursor:pointer;font-size:12px;padding:2px 4px;display:inline-flex;align-items:center;gap:4px;";
    openBtn.textContent = NF.pickerBtn;

    const formWrap = document.createElement("div");
    formWrap.style.cssText = "display:none;align-items:center;gap:6px;width:100%;";
    const nameInp = document.createElement("input");
    nameInp.type = "text";
    nameInp.placeholder = NF.namePh;
    nameInp.style.cssText = "flex:1 1 auto;min-width:0;padding:4px 8px;border-radius:6px;border:1px solid rgba(148,163,184,0.32);background:transparent;color:inherit;font-size:12px;outline:none;";
    const okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.style.cssText = "flex:0 0 auto;padding:4px 10px;border-radius:6px;border:none;background:#2563eb;color:#fff;font-size:11.5px;font-weight:500;cursor:pointer;";
    okBtn.textContent = NF.createAndSelect;
    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.style.cssText = "flex:0 0 auto;padding:4px 8px;border-radius:6px;border:1px solid rgba(148,163,184,0.28);background:transparent;color:inherit;font-size:11.5px;cursor:pointer;";
    cancelBtn.textContent = NF.cancel;
    const errSpan = document.createElement("span");
    errSpan.style.cssText = "display:none;color:#f87171;font-size:11px;white-space:nowrap;";

    formWrap.appendChild(nameInp);
    formWrap.appendChild(okBtn);
    formWrap.appendChild(cancelBtn);
    formWrap.appendChild(errSpan);

    const doPickerCreate = async () => {
      const name = (nameInp.value || "").trim();
      errSpan.style.display = "none";
      if (!name) {
        errSpan.textContent = NF.emptyErr;
        errSpan.style.display = "inline";
        nameInp.focus();
        return;
      }
      const rawCur = (input.value || "").trim();
      let parentPath = rawCur;
      okBtn.disabled = true;
      okBtn.textContent = NF.creating;
      try {
        let createdPath;
        try {
          createdPath = await createLocalFolder(parentPath, name);
        } catch (firstErr) {
          const lastSlash = Math.max(parentPath.lastIndexOf("/"), parentPath.lastIndexOf("\\"));
          if (lastSlash > 0 && !parentPath.endsWith("/") && !parentPath.endsWith("\\")) {
            createdPath = await createLocalFolder(parentPath.slice(0, lastSlash), name);
          } else {
            throw firstErr;
          }
        }
        setNativeInputValue(input, createdPath);
        const confirmBtn = findPickerConfirmButton(overlay);
        if (confirmBtn) {
          setTimeout(() => confirmBtn.click(), 60);
        }
      } catch (err) {
        errSpan.textContent = (err && err.message) || NF.failed;
        errSpan.style.display = "inline";
      } finally {
        okBtn.disabled = false;
        okBtn.textContent = NF.createAndSelect;
      }
    };

    openBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      openBtn.style.display = "none";
      formWrap.style.display = "flex";
      setTimeout(() => nameInp.focus(), 20);
    });
    cancelBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      formWrap.style.display = "none";
      openBtn.style.display = "inline-flex";
      errSpan.style.display = "none";
    });
    okBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      doPickerCreate();
    });
    nameInp.addEventListener("keydown", (ev) => {
      ev.stopPropagation();
      if (ev.key === "Enter") {
        ev.preventDefault();
        doPickerCreate();
      } else if (ev.key === "Escape") {
        ev.preventDefault();
        formWrap.style.display = "none";
        openBtn.style.display = "inline-flex";
      }
    });

    strip.appendChild(openBtn);
    strip.appendChild(formWrap);
    headerRow.parentElement.insertBefore(strip, headerRow.nextSibling);
  }

  function mountNewFolderEnhancements() {
    mountNewFolderInProjectStep();
    mountNewFolderInInteractivePicker();
  }

  // ---- Boot & Observers ----

  function start() {
    loadPrefs();
    mountFooterButton();
    mountNewFolderEnhancements();
    checkCascadeNavigationForTitleSync();

    const obs = new MutationObserver((mutations) => {
      if (!document.getElementById("mgy-desktop-sidebar-extras")) {
        mountFooterButton();
      }
      mountNewFolderEnhancements();
      checkCascadeNavigationForTitleSync();
      for (let i = 0; i < mutations.length; i++) {
        const t = mutations[i].target;
        if (t && t.nodeType === 3) {
          const rec = state.textOrigMap.get(t);
          if (rec && t.nodeValue === rec.tr) continue;
        }
        if (t && t.nodeType === 1 && t.closest && t.closest('[data-mgy-ai-ui="1"]')) {
          continue;
        }
        scheduleDomScan();
        break;
      }
    });
    obs.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["aria-expanded"]
    });

    // Track explicit user clicks on thinking triggers & general tab activity so idle/background
    // autonomous runs never spam DeepSeek with hundreds of unviewed thinking blocks.
    let scrollScanTimer = null;
    const markActivity = () => {
      state.lastUserActivityAt = Date.now();
    };
    document.addEventListener("pointerdown", (ev) => {
      markActivity();
      const trig = ev.target && ev.target.closest ? ev.target.closest('[data-testid="thinking-collapsible-trigger"]') : null;
      if (trig) {
        // Clicking a collapsed trigger marks it as explicitly user-expanded
        if (trig.getAttribute("aria-expanded") !== "true") {
          state.userExpandedTriggers.add(trig);
        } else {
          state.userExpandedTriggers.delete(trig);
        }
      }
    }, { capture: true, passive: true });
    document.addEventListener("keydown", markActivity, { passive: true });
    document.addEventListener("wheel", () => {
      markActivity();
      if (!scrollScanTimer) {
        scrollScanTimer = setTimeout(() => { scrollScanTimer = null; scheduleDomScan(); }, 280);
      }
    }, { passive: true });
    document.addEventListener("scroll", () => {
      markActivity();
      if (!scrollScanTimer) {
        scrollScanTimer = setTimeout(() => { scrollScanTimer = null; scheduleDomScan(); }, 280);
      }
    }, { capture: true, passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        markActivity();
        scheduleDomScan();
        if (Date.now() - quotaState.lastFetchedAt > 120000) {
          fetchQuotaSummary(false);
        }
      }
    });

    // Periodically refresh title auto-translate hook & quota bar when tab is visible
    setInterval(() => {
      if (document.visibilityState === "visible") {
        checkCascadeNavigationForTitleSync();
        maybeKickTitleSync(false);
        if (Date.now() - quotaState.lastFetchedAt > 180000) {
          fetchQuotaSummary(false);
        } else {
          renderQuotaCard();
        }
      }
    }, 25000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
