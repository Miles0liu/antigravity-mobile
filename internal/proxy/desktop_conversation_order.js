const mgyDesktopConversationOrder = ((language) => {
  const key = "mgy_conversation_order";
  const explicitFolderFlagKey = "mgy_explicit_folder_order";
  const endpoint = "/gateway/conversation-order";

  let mode = "activity";
  let explicitFolderOrder = false;
  let customFolderIdsCache = [];
  let applyingRemote = false;
  let lastKnownUpdatedAtMs = 0;
  let pushTimer = null;

  function safeParseArray(raw) {
    if (!raw || typeof raw !== "string") return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string" && x.trim() !== "") : [];
    } catch (_) {
      return [];
    }
  }

  try {
    const saved = localStorage.getItem(key);
    if (saved === "creation" || saved === "manual") mode = "creation";
    if (saved === "manual") localStorage.setItem(key, mode);
    explicitFolderOrder = localStorage.getItem(explicitFolderFlagKey) === "1" ||
      localStorage.getItem("projectsFolderSortBy") === "custom";
    customFolderIdsCache = explicitFolderOrder ? safeParseArray(localStorage.getItem("projectsOrder")) : [];
    // Clean up legacy accidental frozen projectsOrder snapshot when user never opted into custom folder order
    if (!explicitFolderOrder && localStorage.getItem("projectsFolderSortBy") === null && localStorage.getItem("projectsOrder") !== null) {
      localStorage.removeItem("projectsOrder");
    }
  } catch (_) {}

  function timestamp(value) {
    if (typeof value === "string") return Date.parse(value);
    if (value?.seconds == null) return NaN;
    return Number(value.seconds) * 1000 + Number(value.nanos ?? 0) / 1e6;
  }

  function creationTime(summary) {
    for (const value of [summary?.createdTime, summary?.trajectoryMetadata?.createdAt]) {
      const date = timestamp(value);
      if (Number.isFinite(date)) return date;
    }
    return -Infinity;
  }

  function compare(aID, aTime, bID, bTime) {
    if (aTime !== bTime) return aTime > bTime ? -1 : 1;
    return aID < bID ? -1 : aID > bID ? 1 : 0;
  }

  function sortIDs(ids, timeForID) {
    return [...ids].sort((a, b) => compare(a, timeForID(a), b, timeForID(b)));
  }

  function sortRows(rows, rankedIDs = []) {
    const ranks = new Map(rankedIDs.map((id, index) => [id, index]));
    return rows
      .map((row) => ({ row, time: creationTime(row.summary), rank: ranks.get(row.cascadeId) }))
      .sort((a, b) => {
        if (a.rank !== b.rank) {
          if (a.rank === undefined) return -1;
          if (b.rank === undefined) return 1;
          return a.rank - b.rank;
        }
        return compare(a.row.cascadeId, a.time, b.row.cascadeId, b.time);
      })
      .map(({ row }) => row);
  }

  function sortFoldersByCreation(projectIds, rows, titleForId, isCloud = () => false) {
    const maxCreated = new Map();
    if (Array.isArray(rows)) {
      for (const item of rows) {
        const pid = item?.summary?.trajectoryMetadata?.projectId;
        if (!pid) continue;
        const created = creationTime(item.summary);
        const prev = maxCreated.get(pid) ?? -Infinity;
        if (created > prev) maxCreated.set(pid, created);
      }
    }
    const baseline = [...projectIds].sort((a, b) => {
      const ca = !!isCloud(a);
      const cb = !!isCloud(b);
      if (ca !== cb) return ca ? -1 : 1;
      const ta = maxCreated.get(a) ?? -Infinity;
      const tb = maxCreated.get(b) ?? -Infinity;
      if (ta !== tb) return ta > tb ? -1 : 1;
      const cmp = String(titleForId(a) || "").localeCompare(String(titleForId(b) || ""));
      if (cmp !== 0) return cmp;
      return a < b ? -1 : a > b ? 1 : 0;
    });
    if (!explicitFolderOrder || customFolderIdsCache.length === 0) {
      return baseline;
    }
    const ranks = new Map(customFolderIdsCache.map((id, idx) => [id, idx]));
    return baseline
      .map((id, idx) => ({ id, idx, rank: ranks.get(id) ?? -1 }))
      .sort((lhs, rhs) => (lhs.rank !== rhs.rank ? lhs.rank - rhs.rank : lhs.idx - rhs.idx))
      .map((entry) => entry.id);
  }

  function hasExplicitFolderOrder() {
    return explicitFolderOrder && customFolderIdsCache.length > 0;
  }

  function setStorageWithNotify(storageKey, nextValue) {
    try {
      const prev = window.localStorage.getItem(storageKey);
      if (nextValue === null || nextValue === undefined) {
        if (prev === null) return false;
        window.localStorage.removeItem(storageKey);
      } else {
        if (prev === nextValue) return false;
        window.localStorage.setItem(storageKey, nextValue);
      }
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: storageKey,
          oldValue: prev,
          newValue: nextValue ?? null,
          storageArea: window.localStorage,
        })
      );
      return true;
    } catch (_) {
      return false;
    }
  }

  function forceSidebarRefresh() {
    try {
      const curSort = window.localStorage.getItem("projectsSortBy") || "last_updated";
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "projectsSortBy",
          oldValue: curSort,
          newValue: curSort,
          storageArea: window.localStorage,
        })
      );
      const selectEl = document.getElementById("mgy-desktop-conversation-order");
      if (selectEl && selectEl.value !== mode) {
        selectEl.value = mode;
      }
    } catch (_) {}
  }

  function applyRemoteStatus(status) {
    if (!status || typeof status !== "object") return;
    if (typeof status.updatedAtMs === "number" && status.updatedAtMs > 0) {
      lastKnownUpdatedAtMs = status.updatedAtMs;
    }
    applyingRemote = true;
    try {
      const nextMode = status.orderMode === "creation" ? "creation" : "activity";
      const modeChanged = nextMode !== mode;
      mode = nextMode;
      try {
        window.localStorage.setItem(key, mode);
      } catch (_) {}

      const remoteProjectsOrder = Array.isArray(status.webProjectsOrder) ? status.webProjectsOrder : [];
      explicitFolderOrder = remoteProjectsOrder.length > 0;
      customFolderIdsCache = remoteProjectsOrder;
      try {
        if (explicitFolderOrder) {
          window.localStorage.setItem(explicitFolderFlagKey, "1");
        } else {
          window.localStorage.removeItem(explicitFolderFlagKey);
        }
      } catch (_) {}

      setStorageWithNotify(
        "pinnedProjectIds",
        JSON.stringify(Array.isArray(status.webPinnedProjectIds) ? status.webPinnedProjectIds : [])
      );
      if (explicitFolderOrder) {
        setStorageWithNotify("projectsOrder", JSON.stringify(remoteProjectsOrder));
        setStorageWithNotify("projectsFolderSortBy", "custom");
      } else {
        setStorageWithNotify("projectsOrder", null);
        setStorageWithNotify("projectsFolderSortBy", "last_updated");
      }
      if (Array.isArray(status.webProjectsConversationOrder)) {
        setStorageWithNotify("projectsConversationOrder", JSON.stringify(status.webProjectsConversationOrder));
      }
      if (Array.isArray(status.pinnedConversationOrder)) {
        setStorageWithNotify("pinned_conversations_order", JSON.stringify(status.pinnedConversationOrder));
      }
      if (modeChanged) {
        forceSidebarRefresh();
      }
    } finally {
      applyingRemote = false;
    }
  }

  function schedulePushToGateway(extraPatch = null) {
    if (applyingRemote || typeof window === "undefined" || typeof fetch !== "function") return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(async () => {
      pushTimer = null;
      try {
        const folderSortBy = window.localStorage.getItem("projectsFolderSortBy") || (explicitFolderOrder ? "custom" : "last_updated");
        const projectsOrder = folderSortBy === "custom" ? safeParseArray(window.localStorage.getItem("projectsOrder")) : [];
        explicitFolderOrder = projectsOrder.length > 0;
        customFolderIdsCache = projectsOrder;
        const payload = {
          orderMode: mode,
          webPinnedProjectIds: safeParseArray(window.localStorage.getItem("pinnedProjectIds")),
          webProjectsFolderSortBy: explicitFolderOrder ? "custom" : "last_updated",
          webProjectsOrder: projectsOrder,
          webProjectsConversationOrder: safeParseArray(window.localStorage.getItem("projectsConversationOrder")),
          pinnedConversationOrder: safeParseArray(window.localStorage.getItem("pinned_conversations_order")),
          ...(extraPatch || {}),
        };
        const res = await fetch(endpoint, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data?.updatedAtMs === "number") {
            lastKnownUpdatedAtMs = data.updatedAtMs;
          }
        }
      } catch (_) {}
    }, 180);
  }

  async function pullFromGateway(initial = false) {
    if (typeof window === "undefined" || typeof fetch !== "function") return;
    try {
      const res = await fetch(endpoint, { credentials: "same-origin" });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || typeof data !== "object") return;
      if (initial && (!data.updatedAtMs || data.updatedAtMs === 0)) {
        // Seed gateway if local Web already has pinned projects or explicit custom order
        const pinned = safeParseArray(window.localStorage.getItem("pinnedProjectIds"));
        const convoOrder = safeParseArray(window.localStorage.getItem("projectsConversationOrder"));
        if (mode === "creation" || pinned.length > 0 || explicitFolderOrder || convoOrder.length > 0) {
          schedulePushToGateway({ ifUnsetOnly: true });
        }
        return;
      }
      if (!initial && typeof data.updatedAtMs === "number" && data.updatedAtMs <= lastKnownUpdatedAtMs) {
        return;
      }
      applyRemoteStatus(data);
    } catch (_) {}
  }

  // Hook localStorage writes from Workbench pk(...) hooks so folder/conversation drag & pin sync immediately
  if (typeof window !== "undefined" && typeof Storage !== "undefined") {
    try {
      const watchedKeys = new Set([
        "pinnedProjectIds",
        "projectsOrder",
        "projectsFolderSortBy",
        "projectsConversationOrder",
        "pinned_conversations_order",
      ]);
      const origSetItem = Storage.prototype.setItem;
      const origRemoveItem = Storage.prototype.removeItem;
      Storage.prototype.setItem = function (k, v) {
        origSetItem.call(this, k, v);
        if (this === window.localStorage && !applyingRemote && watchedKeys.has(k)) {
          if (k === "projectsOrder") {
            const parsed = safeParseArray(String(v));
            explicitFolderOrder = parsed.length > 0;
            customFolderIdsCache = parsed;
            origSetItem.call(this, explicitFolderFlagKey, explicitFolderOrder ? "1" : "0");
            if (explicitFolderOrder && window.localStorage.getItem("projectsFolderSortBy") !== "custom") {
              origSetItem.call(this, "projectsFolderSortBy", "custom");
            }
          } else if (k === "projectsFolderSortBy" && v !== "custom") {
            explicitFolderOrder = false;
            customFolderIdsCache = [];
            origRemoveItem.call(this, explicitFolderFlagKey);
          }
          schedulePushToGateway();
        }
      };
      Storage.prototype.removeItem = function (k) {
        origRemoveItem.call(this, k);
        if (this === window.localStorage && !applyingRemote && watchedKeys.has(k)) {
          if (k === "projectsOrder") {
            explicitFolderOrder = false;
            customFolderIdsCache = [];
            origRemoveItem.call(this, explicitFolderFlagKey);
          }
          schedulePushToGateway();
        }
      };

      setTimeout(() => pullFromGateway(true), 60);
      window.addEventListener("focus", () => pullFromGateway(false));
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") pullFromGateway(false);
      });
      setInterval(() => {
        if (document.visibilityState === "visible") pullFromGateway(false);
      }, 8000);
    } catch (_) {}
  }

  const translations = {
    en: {
      title: "Conversation list order", activity: "Recent activity", creation: "Creation time",
      description: "Synced across Web and Mobile. In creation order, drag conversations within a folder.",
    },
    zh: {
      title: "会话列表排序", activity: "最近活动", creation: "创建时间",
      description: "Web 与手机端自动同步。按创建时间排序时，可直接拖动同一文件夹内的会话。",
    },
    "zh-Hant": {
      title: "會話列表排序", activity: "最近活動", creation: "建立時間",
      description: "Web 與手機端自動同步。按建立時間排序時，可直接拖曳同一資料夾內的會話。",
    },
    ja: {
      title: "会話一覧の並び順", activity: "最近の活動", creation: "作成日時",
      description: "Web とモバイル間で自動同期されます。作成日時順では同じフォルダ内で会話をドラッグできます。",
    },
  };
  const labels = translations[language] ?? translations.en;

  function changeMode(nextMode) {
    const normalized = nextMode === "creation" ? "creation" : "activity";
    try {
      mode = normalized;
      localStorage.setItem(key, mode);
    } catch (_) {
      return false;
    }
    forceSidebarRefresh();
    schedulePushToGateway({ orderMode: mode });
    return true;
  }

  function control(createElement) {
    const id = "mgy-desktop-conversation-order";
    return createElement("div", { className: "flex items-center justify-between gap-4 rounded-lg border border-border p-4" },
      createElement("div", null,
        createElement("label", { htmlFor: id, className: "text-sm font-medium" }, labels.title),
        createElement("p", { id: id + "-description", className: "text-sm text-muted-foreground" }, labels.description)
      ),
      createElement("select", {
        id,
        className: "rounded-md border border-border bg-background p-2 text-sm text-foreground",
        "aria-describedby": id + "-description",
        defaultValue: mode,
        onChange: (event) => {
          if (!changeMode(event.target.value)) event.target.value = mode;
        }
      },
      createElement("option", { value: "activity" }, labels.activity),
      createElement("option", { value: "creation" }, labels.creation))
    );
  }

  return {
    get byCreation() { return mode === "creation"; },
    creationTime,
    sortIDs,
    sortRows,
    sortFoldersByCreation,
    hasExplicitFolderOrder,
    control,
    changeMode,
  };
})
