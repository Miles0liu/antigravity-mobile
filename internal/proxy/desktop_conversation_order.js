const mgyDesktopConversationOrder = ((language) => {
  const key = "mgy_conversation_order";
  let mode = "activity";
  try {
    const saved = localStorage.getItem(key);
    if (saved === "creation" || saved === "manual") mode = "creation";
    if (saved === "manual") localStorage.setItem(key, mode);
  } catch (_) {}
  const byCreation = mode === "creation";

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

  const translations = {
    en: {
      title: "Conversation list order", activity: "Recent activity", creation: "Creation time",
      description: "In creation order, drag conversations within a folder. New conversations appear at the top.",
    },
    zh: {
      title: "会话列表排序", activity: "最近活动", creation: "创建时间",
      description: "按创建时间排序时，可直接拖动同一文件夹内的会话。新会话出现在顶部。",
    },
    "zh-Hant": {
      title: "會話列表排序", activity: "最近活動", creation: "建立時間",
      description: "按建立時間排序時，可直接拖曳同一資料夾內的會話。新會話顯示在頂部。",
    },
    ja: {
      title: "会話一覧の並び順", activity: "最近の活動", creation: "作成日時",
      description: "作成日時順では、同じフォルダ内で会話をドラッグできます。新しい会話は先頭に表示されます。",
    },
  };
  const labels = translations[language] ?? translations.en;

  function changeMode(nextMode) {
    try {
      localStorage.setItem(key, nextMode);
    } catch (_) {
      return false;
    }
    location.reload();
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

  return { byCreation, creationTime, sortIDs, sortRows, control, changeMode };
})
