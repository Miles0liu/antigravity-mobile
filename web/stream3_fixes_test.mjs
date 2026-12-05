import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { webcrypto } from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

const e2eeSource = fs.readFileSync(path.join(__dirname, "js/e2ee.js"), "utf8");
const swSource = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
const coreSource = fs.readFileSync(path.join(__dirname, "js/core.js"), "utf8");
const navSource = fs.readFileSync(path.join(__dirname, "js/nav.js"), "utf8");
const chatSource = fs.readFileSync(path.join(__dirname, "js/chat.js"), "utf8");
const actionsSource = fs.readFileSync(path.join(__dirname, "js/actions.js"), "utf8");
const v233Source = fs.readFileSync(path.join(__dirname, "js/v233.js"), "utf8");
const initSource = fs.readFileSync(path.join(__dirname, "js/init.js"), "utf8");
const desktopOrderSource = fs.readFileSync(
  path.join(repoRoot, "internal/proxy/desktop_conversation_order.js"),
  "utf8"
);

function createMemStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    _map: map,
    get length() {
      return map.size;
    },
    key: (i) => Array.from(map.keys())[i] ?? null,
    getItem: (k) => (map.has(String(k)) ? map.get(String(k)) : null),
    setItem: (k, v) => map.set(String(k), String(v)),
    removeItem: (k) => map.delete(String(k)),
    clear: () => map.clear(),
  };
}

// =============================================================================
// #F5: BYO-Relay custom domain E2EE auto-detection & persistence (e2ee.js + sw.js)
// =============================================================================
test("#F5 e2ee.js auto-detects 426 on custom BYO-Relay origin, persists flag, notifies SW, and transparently upgrades /api/v1/auth/pair", async () => {
  const storage = createMemStorage();
  const swMessages = [];
  const nativeCalls = [];

  // Generate a real gateway P-256 ECDH key pair for /healthz e2ee_pub
  const gwKp = await webcrypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveBits"]
  );
  const gwRawPub = new Uint8Array(await webcrypto.subtle.exportKey("raw", gwKp.publicKey));
  const gwPubB64Url = Buffer.from(gwRawPub).toString("base64url");

  const nativeFetch = async (input, init = {}) => {
    const urlStr = typeof input === "string" ? input : input.url;
    const u = new URL(urlStr, "https://relay.example.com");
    nativeCalls.push({ path: u.pathname, method: init.method || "GET", body: init.body });

    if (u.pathname === "/api/v1/auth/pair") {
      return new Response(JSON.stringify({ error: "e2ee_required" }), { status: 426 });
    }
    if (u.pathname === "/healthz") {
      return new Response(
        JSON.stringify({ status: "ok", e2ee_required: true, e2ee_pub: gwPubB64Url }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (u.pathname === "/api/v1/e2ee/pair") {
      const parsed = JSON.parse(String(init.body || "{}"));
      assert.ok(parsed.client_pub, "encrypted pair request must carry client_pub");
      assert.ok(parsed.ciphertext, "encrypted pair request must carry ciphertext");

      // Derive the matching pair AES-GCM key on the mock gateway side
      const clientPubRaw = Buffer.from(parsed.client_pub, "base64url");
      const clientPubKey = await webcrypto.subtle.importKey(
        "raw",
        clientPubRaw,
        { name: "ECDH", namedCurve: "P-256" },
        false,
        []
      );
      const shared = new Uint8Array(
        await webcrypto.subtle.deriveBits({ name: "ECDH", public: clientPubKey }, gwKp.privateKey, 256)
      );
      const saltKey = await webcrypto.subtle.importKey(
        "raw",
        new TextEncoder().encode("mgy-e2ee-pair-v1"),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      );
      const prk = new Uint8Array(await webcrypto.subtle.sign("HMAC", saltKey, shared));
      const prkKey = await webcrypto.subtle.importKey(
        "raw",
        prk,
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      );
      const info = new TextEncoder().encode(`pair:${parsed.client_pub}:${gwPubB64Url}`);
      const expandIn = new Uint8Array(info.length + 1);
      expandIn.set(info, 0);
      expandIn[info.length] = 0x01;
      const pairAesRaw = new Uint8Array(await webcrypto.subtle.sign("HMAC", prkKey, expandIn));
      const pairAes = await webcrypto.subtle.importKey(
        "raw",
        pairAesRaw,
        { name: "AES-GCM" },
        false,
        ["encrypt", "decrypt"]
      );

      // Verify gateway can decrypt the client pair request
      const frame = Buffer.from(parsed.ciphertext, "base64");
      const plainReq = await webcrypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: frame.subarray(0, 12),
          additionalData: new TextEncoder().encode(`mgy-e2ee-pair-v1:${parsed.client_pub}:c2s`),
        },
        pairAes,
        frame.subarray(12)
      );
      const reqJson = JSON.parse(new TextDecoder().decode(plainReq));
      assert.equal(reqJson.code, "123456");

      // Encrypt mock gateway pair response (matches { status, body } schema in e2ee.js)
      const saltB64 = Buffer.from(webcrypto.getRandomValues(new Uint8Array(16))).toString("base64url");
      const respObj = {
        status: 200,
        body: {
          device_id: "dev-byo-1",
          device_token: "tok-session-abc",
          e2ee_gateway_pub: gwPubB64Url,
          e2ee_salt: saltB64,
        },
      };
      const nonce = webcrypto.getRandomValues(new Uint8Array(12));
      const ct = new Uint8Array(
        await webcrypto.subtle.encrypt(
          {
            name: "AES-GCM",
            iv: nonce,
            additionalData: new TextEncoder().encode(`mgy-e2ee-pair-v1:${parsed.client_pub}:s2c`),
          },
          pairAes,
          new TextEncoder().encode(JSON.stringify(respObj))
        )
      );
      const outFrame = new Uint8Array(12 + ct.length);
      outFrame.set(nonce, 0);
      outFrame.set(ct, 12);
      return new Response(JSON.stringify({ ciphertext: Buffer.from(outFrame).toString("base64") }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response("not found", { status: 404 });
  };

  function bootE2EE(memStorage) {
    class FakeWS {}
    const swController = { postMessage: (m) => swMessages.push(m) };
    const sandbox = {
      console,
      Date,
      Math,
      JSON,
      URL,
      URLSearchParams,
      Headers,
      Request,
      Response,
      Uint8Array,
      DataView,
      ArrayBuffer,
      TextEncoder,
      TextDecoder,
      EventTarget,
      Set,
      Map,
      Promise,
      Error,
      setTimeout,
      clearTimeout,
      btoa: (s) => Buffer.from(s, "binary").toString("base64"),
      atob: (s) => Buffer.from(s, "base64").toString("binary"),
      crypto: webcrypto,
      fetch: nativeFetch,
      WebSocket: FakeWS,
      localStorage: memStorage,
      sessionStorage: createMemStorage(),
      location: {
        protocol: "https:",
        hostname: "relay.example.com",
        host: "relay.example.com",
        origin: "https://relay.example.com",
        pathname: "/",
        search: "",
        hash: "",
        href: "https://relay.example.com/",
        replace: () => {},
      },
      history: { replaceState: () => {} },
      navigator: {
        serviceWorker: {
          controller: swController,
          addEventListener: () => {},
          getRegistration: async () => ({ active: swController }),
        },
      },
      document: {
        querySelector: () => null,
        documentElement: { getAttribute: () => "" },
      },
    };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(e2eeSource, sandbox, { filename: "web/js/e2ee.js" });
    return sandbox;
  }

  const win1 = bootE2EE(storage);
  assert.equal(win1.__MGY_E2EE__.isRelayOrigin(), false, "custom domain starts non-relay before 426/healthz");

  // First tap pair: hits 426 -> persists flag -> transparently upgrades to /api/v1/e2ee/pair!
  const pairResp = await win1.fetch("/api/v1/auth/pair", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: "123456" }),
  });
  assert.equal(pairResp.status, 200);
  const pairBody = await pairResp.json();
  assert.equal(pairBody.device_id, "dev-byo-1");
  assert.equal(storage.getItem("mgy_e2ee_required_origin"), "1");
  assert.equal(win1.__MGY_E2EE__.isRelayOrigin(), true);
  assert.equal(win1.__MGY_E2EE__.getCreds()?.deviceId, "dev-byo-1", "device creds must be derived and persisted");
  assert.ok(
    swMessages.some((m) => m.type === "MGY_E2EE_CREDS" && m.forceE2EE === true),
    "must sync forceE2EE: true to Service Worker"
  );

  // Subsequent reload on same origin reads persisted LS_E2EE_REQUIRED immediately
  const win2 = bootE2EE(storage);
  assert.equal(win2.__MGY_E2EE__.isRelayOrigin(), true, "persisted origin flag must restore relay mode on reload");
});

test("#F5 sw.js persists swForceE2EE in IDB and enables isSwRelayOrigin for custom HTTPS domains only", async () => {
  const idbData = new Map();
  const listeners = new Map();

  const fakeIDB = {
    open() {
      const req = { result: null };
      queueMicrotask(() => {
        req.result = {
          objectStoreNames: { contains: () => true },
          transaction(_store, _mode) {
            const tx = {
              objectStore() {
                return {
                  get(key) {
                    const r = {};
                    queueMicrotask(() => {
                      r.result = idbData.get(key);
                      r.onsuccess?.();
                    });
                    return r;
                  },
                  put(val, key) {
                    idbData.set(key, val);
                    queueMicrotask(() => tx.oncomplete?.());
                  },
                  delete(key) {
                    idbData.delete(key);
                    queueMicrotask(() => tx.oncomplete?.());
                  },
                };
              },
            };
            return tx;
          },
        };
        req.onsuccess?.();
      });
      return req;
    },
  };

  const sandbox = {
    console,
    URL,
    Request,
    Response,
    Headers,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    DataView,
    Promise,
    Set,
    Map,
    indexedDB: fakeIDB,
    crypto: webcrypto,
    location: { protocol: "https:", hostname: "relay.example.com", origin: "https://relay.example.com" },
    addEventListener: (type, fn) => listeners.set(type, fn),
    skipWaiting: () => {},
    clients: { claim: () => {} },
    caches: { open: async () => ({ add: async () => {}, match: async () => null, put: async () => {} }), keys: async () => [] },
    fetch: async () => new Response("ok"),
  };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(swSource, sandbox, { filename: "web/sw.js" });

  assert.equal(sandbox.isSwRelayOrigin(new URL("https://relay.example.com/")), false);
  assert.equal(sandbox.isSwRelayOrigin(new URL("https://r-deadbeef.tw2.multigravity.app/")), true);
  assert.equal(sandbox.isSwRelayOrigin(new URL("https://localhost:58900/")), false);

  let waitPromise = null;
  listeners.get("message")({
    data: { type: "MGY_E2EE_CREDS", creds: { deviceId: "d1", keyB64: "AAAA", bearer: "b1" }, forceE2EE: true },
    waitUntil: (p) => { waitPromise = p; },
  });
  await waitPromise;

  assert.equal(idbData.get("forceE2EE"), true);
  assert.equal(sandbox.isSwRelayOrigin(new URL("https://relay.example.com/")), true);
  assert.equal(sandbox.isSwRelayOrigin(new URL("http://relay.example.com/")), false);
  assert.equal(sandbox.isSwRelayOrigin(new URL("https://192.168.1.10/")), false);
});

// =============================================================================
// #F3: Stream WS non-destructive retry frame
// =============================================================================
test("#F3 chat.js applyStreamDelta preserves ws state on retry frame without wiping steps/messages", () => {
  const fnStart = chatSource.indexOf("function applyStreamDelta(ws, data)");
  const fnEnd = chatSource.indexOf("\nfunction ", fnStart + 10);
  const snippet = chatSource.slice(fnStart, fnEnd);

  const sandbox = {
    Map,
    Array,
    Math,
    Boolean,
    setStepsWindowState: () => {},
  };
  vm.createContext(sandbox);
  vm.runInContext(snippet, sandbox, { filename: "web/js/chat.js#applyStreamDelta" });

  const ws = {
    __cascadeId: "cid-1",
    __steps: [{ type: "CORTEX_STEP_TYPE_USER_INPUT" }],
    __messages: [{ id: "m1", type: "user", text: "hi" }],
    __serverStepsOffset: 10,
    __loadedStepsOffset: 10,
  };
  const ok = sandbox.applyStreamDelta(ws, { type: "retry", cascadeId: "cid-1" });
  assert.equal(ok, true);
  assert.equal(ws.__steps.length, 1);
  assert.equal(ws.__messages.length, 1);
  assert.equal(ws.__serverStepsOffset, 10);

  // Also verify ws.onmessage handles retry before applyStreamDelta and sets sync pill to "syncing"
  const msgStart = chatSource.indexOf("ws.onmessage = (event) => {");
  const msgSlice = chatSource.slice(msgStart, msgStart + 900);
  assert.match(msgSlice, /if \(data\.type === "retry"\)/);
  assert.match(msgSlice, /setChatSyncPillState\("syncing"\)/);
});

// =============================================================================
// #F9: getSessionStepsCache(cid) 0-arg & 1-arg + prewarm schema compatibility
// =============================================================================
test("#F9 core.js getSessionStepsCache(cid) supports both 0-arg map and 1-arg entry lookup", () => {
  const sandbox = {
    console,
    Date,
    Math,
    Map,
    Set,
    Array,
    Object,
    String,
    Number,
    Boolean,
    JSON,
    Promise,
    Error,
    RegExp,
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    localStorage: createMemStorage(),
    document: {
      addEventListener: () => {},
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      visibilityState: "visible",
    },
    navigator: { onLine: true },
    location: { origin: "https://example.invalid", protocol: "https:", host: "example.invalid" },
    addEventListener: () => {},
    fetch: async () => ({ ok: true, status: 200, headers: new Map(), json: async () => ({}) }),
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(coreSource, sandbox, { filename: "web/js/core.js" });

  const entry = { steps: [{ type: "CORTEX_STEP_TYPE_USER_INPUT" }], isRunning: false, stepsOffset: 0 };
  sandbox.setSessionStepsCache("cid-alpha", entry);

  assert.deepEqual(sandbox.window.getSessionStepsCache("cid-alpha"), entry);
  assert.equal(sandbox.window.getSessionStepsCache("cid-missing"), undefined);
  assert.equal(sandbox.window.getSessionStepsCache()["cid-alpha"], entry);
});

test("#F9 nav.js prewarm preserves existing.steps and openChat renders cached.messages preview when steps absent", async () => {
  const cacheMap = {};
  const renderedCalls = [];
  const syncStates = [];

  const sandbox = {
    console,
    Date,
    RegExp,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Math,
    Promise,
    Error,
    JSON,
    encodeURIComponent,
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    localStorage: createMemStorage(),
    document: {
      visibilityState: "visible",
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      body: { classList: { contains: () => false, add: () => {}, remove: () => {} } },
    },
    navigator: { onLine: true },
    location: { origin: "https://example.invalid", search: "", pathname: "/" },
    fetch: async () => ({
      ok: true,
      json: async () => ({
        status: "CASCADE_RUN_STATUS_RUNNING",
        historyEpoch: "ep-2",
        messages: [
          { id: "m1", type: "user", text: "Hello prewarm" },
          { id: "m2", type: "agent", text: "Hi from prewarm" },
        ],
      }),
    }),
    t: (s) => s,
    escapeHtml: (s) => String(s ?? ""),
    DraftManager: { has: () => false, getDraft: () => null },
    isConversationListActive: () => true,
    sessionStepsCache: cacheMap,
    getSessionStepsCache: (cid) => (cid ? cacheMap[cid] : cacheMap),
    setSessionStepsCache: (cid, data) => { cacheMap[cid] = data; },
    renderMessages: (steps, isRunning, opts) => renderedCalls.push({ steps, isRunning, opts }),
    setChatSyncPillState: (st) => syncStates.push(st),
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(navSource, sandbox, { filename: "web/js/nav.js" });

  // 1. Prewarm when existing cache has steps must preserve existing.steps & stepsOffset
  cacheMap["cid-has-steps"] = {
    steps: [{ type: "CORTEX_STEP_TYPE_USER_INPUT", userInput: { userResponse: "orig" } }],
    stepsOffset: 4,
    isRunning: false,
  };
  vm.runInContext(`webActivePrefetchQueue = [{ cid: "cid-has-steps", sig: "s1" }]; pumpWebActiveTasksPrefetch();`, sandbox);
  await new Promise((r) => setTimeout(r, 10));

  assert.equal(cacheMap["cid-has-steps"].steps.length, 1, "existing.steps must be preserved during prewarm merge");
  assert.equal(cacheMap["cid-has-steps"].stepsOffset, 4, "existing.stepsOffset must be preserved");
  assert.equal(cacheMap["cid-has-steps"].messages.length, 2, "prewarmed messages must be merged");
  assert.equal(cacheMap["cid-has-steps"].isRunning, true, "isRunning should reflect running status");

  // 2. renderCachedChatEntryPreview renders messages as synthetic preview steps when steps absent
  const rendered = sandbox.window.renderCachedChatEntryPreview(
    {
      status: "CASCADE_RUN_STATUS_IDLE",
      messages: [
        { id: "m1", type: "user", text: "Question?" },
        { id: "m2", type: "agent", text: "Answer!" },
      ],
    },
    "cid-preview-only"
  );
  assert.equal(rendered, true);
  assert.equal(renderedCalls.length, 1);
  assert.equal(renderedCalls[0].opts.isPreviewFromMessages, true);
  assert.equal(renderedCalls[0].steps.length, 2);
  assert.equal(renderedCalls[0].steps[0].type, "CORTEX_STEP_TYPE_USER_INPUT");
  assert.equal(renderedCalls[0].steps[1].type, "CORTEX_STEP_TYPE_PLANNER_RESPONSE");
  assert.equal(syncStates[0], "syncing");
});

// =============================================================================
// #F8 & #F15: nav.js order baseRev/409 rebase + /gateway/events hello watermarks
// =============================================================================
test("#F8 and #F15 nav.js tracks conversationOrderRev with 409 rebase retry and refreshes roaming watermarks on hello unchanged", async () => {
  const fetchLog = [];
  let postAttempt = 0;
  let orderRefreshes = 0;
  let uiPrefsPulls = 0;
  let draftsPulls = 0;
  let quotaFetches = 0;

  const sandbox = {
    console,
    Date,
    RegExp,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Math,
    Promise,
    Error,
    JSON,
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    localStorage: createMemStorage(),
    document: {
      visibilityState: "visible",
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      body: { classList: { contains: () => false, add: () => {}, remove: () => {} } },
    },
    navigator: { onLine: true },
    location: { origin: "https://example.invalid", search: "", pathname: "/" },
    fetch: async (url, init = {}) => {
      const u = String(url);
      const body = init.body ? JSON.parse(init.body) : null;
      fetchLog.push({ url: u, method: init.method || "GET", body });
      if (u === "/gateway/conversation-order" && (init.method || "GET") === "GET") {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            rev: 5,
            updatedAtMs: 1000,
            pinnedFolderIds: ["project:old"],
            expandedFolderIds: ["project:exp1"],
          }),
        };
      }
      if (u === "/gateway/conversation-order" && init.method === "POST") {
        postAttempt++;
        if (postAttempt === 1) {
          return {
            ok: false,
            status: 409,
            json: async () => ({
              error: "conflict",
              prefs: {
                rev: 7,
                updatedAtMs: 2000,
                pinnedFolderIds: ["project:stale-remote"],
                expandedFolderIds: ["project:remote-expanded"],
              },
            }),
          };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({ rev: 8, updatedAtMs: 3000 }),
        };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    },
    t: (s) => s,
    escapeHtml: (s) => String(s ?? ""),
    DraftManager: { has: () => false, getDraft: () => null },
    isConversationListActive: () => true,
    MgyUIPrefsSync: { pull: () => { uiPrefsPulls++; } },
    MgyDraftsSync: { pullNow: () => { draftsPulls++; } },
    fetchCockpitQuotas: () => { quotaFetches++; },
    renderLinkHealth: () => {},
    pulseLinkDot: () => {},
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(navSource, sandbox, { filename: "web/js/nav.js" });

  // #F8: Seed rev=5 via syncMobileWebOrderModeFromGateway, then push a field-scoped patch that hits 409 and retries with rev=7
  sandbox.window.loadConversationOrder();
  await new Promise((r) => setTimeout(r, 10));
  sandbox.window.gatewayOrderState.pinnedFolderIds = ["project:new-pin"];
  await sandbox.window.pushGatewayOrderPatch({ pinnedFolderIds: ["project:new-pin"] });

  const posts = fetchLog.filter((c) => c.method === "POST" && c.url === "/gateway/conversation-order");
  assert.equal(posts.length, 2, "409 conflict must trigger exactly one rebase retry");
  assert.deepEqual(posts[0].body, { pinnedFolderIds: ["project:new-pin"], baseRev: 5 });
  assert.deepEqual(posts[1].body, { pinnedFolderIds: ["project:new-pin"], baseRev: 7 });
  // Non-mutated remote field hydrated from 409 prefs, while our mutated pinnedFolderIds stayed intact!
  assert.deepEqual(Array.from(sandbox.window.gatewayOrderState.expandedFolderIds), ["project:remote-expanded"]);
  assert.deepEqual(Array.from(sandbox.window.gatewayOrderState.pinnedFolderIds), ["project:new-pin"]);

  // #F15: hello roaming watermarks
  sandbox.window.loadConversationOrder = () => { orderRefreshes++; };
  sandbox.window.handleListEventFrame({
    type: "hello",
    rev: 10,
    unchanged: false,
    orderRev: 1,
    uiPrefsRev: 2,
    draftsRev: 3,
    accountEpoch: 4,
  });
  assert.equal(orderRefreshes, 0, "initial hello only records baseline watermarks");
  assert.equal(uiPrefsPulls, 0);
  assert.equal(draftsPulls, 0);
  assert.equal(quotaFetches, 0);

  // Reconnect hello with unchanged: true BUT advanced watermarks -> must trigger all 4 targeted refreshes!
  sandbox.window.handleListEventFrame({
    type: "hello",
    rev: 10,
    unchanged: true,
    orderRev: 2,
    uiPrefsRev: 3,
    draftsRev: 4,
    accountEpoch: 5,
  });
  assert.equal(orderRefreshes, 1);
  assert.equal(uiPrefsPulls, 1);
  assert.equal(draftsPulls, 1);
  assert.equal(quotaFetches, 1);

  // Another hello with identical watermarks -> zero duplicate refreshes
  sandbox.window.handleListEventFrame({
    type: "hello",
    rev: 10,
    unchanged: true,
    orderRev: 2,
    uiPrefsRev: 3,
    draftsRev: 4,
    accountEpoch: 5,
  });
  assert.equal(orderRefreshes, 1);
  assert.equal(uiPrefsPulls, 1);
  assert.equal(draftsPulls, 1);
  assert.equal(quotaFetches, 1);
});

// =============================================================================
// #F8: desktop_conversation_order.js field-scoped patches + baseRev + 409 rebase
// =============================================================================
test("#F8 desktop_conversation_order.js sends field-scoped patches with baseRev and rebases on 409", async () => {
  const store = new Map();
  class FakeStorage {
    getItem(k) { return store.has(String(k)) ? store.get(String(k)) : null; }
    setItem(k, v) { store.set(String(k), String(v)); }
    removeItem(k) { store.delete(String(k)); }
  }
  const localStorage = new FakeStorage();
  const posts = [];
  let postCount = 0;

  const sandbox = {
    console,
    Date,
    Math,
    Map,
    Set,
    Array,
    Object,
    String,
    Number,
    Boolean,
    JSON,
    Promise,
    Storage: FakeStorage,
    StorageEvent: function StorageEvent(type, init) { this.type = type; Object.assign(this, init); },
    localStorage,
    setTimeout: (fn) => { fn(); return 1; },
    clearTimeout: () => {},
    requestAnimationFrame: (fn) => fn(),
    addEventListener: () => {},
    dispatchEvent: () => {},
    document: {
      visibilityState: "visible",
      hidden: false,
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
    },
    location: { protocol: "https:", host: "example.invalid" },
    __MGY_GET_EVENTS_BUS__: () => ({ subscribe: () => () => {} }),
    fetch: async (url, init = {}) => {
      if (url === "/gateway/projects") return { ok: true, json: async () => [] };
      if (url === "/gateway/conversation-order" && (init.method || "GET") === "GET") {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            rev: 10,
            updatedAtMs: 5000,
            orderMode: "activity",
            webPinnedProjectIds: ["p1"],
            webProjectsOrder: ["p1", "p2"],
          }),
        };
      }
      if (url === "/gateway/conversation-order" && init.method === "POST") {
        const body = JSON.parse(init.body);
        posts.push(body);
        postCount++;
        if (postCount === 1) {
          return {
            ok: false,
            status: 409,
            json: async () => ({
              error: "conflict",
              prefs: {
                rev: 12,
                updatedAtMs: 6000,
                orderMode: "creation",
                webPinnedProjectIds: ["p1"],
                webProjectsOrder: ["p1", "p2"],
              },
            }),
          };
        }
        return { ok: true, status: 200, json: async () => ({ rev: 13, updatedAtMs: 7000 }) };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(`${desktopOrderSource}("en");`, sandbox, { filename: "desktop_conversation_order.js" });
  await new Promise((r) => setTimeout(r, 15));

  // Mutate ONLY pinned_conversations_order via hooked localStorage.setItem
  localStorage.setItem("pinned_conversations_order", JSON.stringify(["c-top"]));
  await new Promise((r) => setTimeout(r, 15));

  assert.equal(posts.length, 2, "409 must trigger single rebase retry");
  assert.deepEqual(
    Object.keys(posts[0]).sort(),
    ["baseRev", "pinnedConversationOrder"],
    "must send ONLY the mutated field + baseRev, never dumping all 9 fields"
  );
  assert.equal(posts[0].baseRev, 10);
  assert.deepEqual(posts[0].pinnedConversationOrder, ["c-top"]);
  assert.equal(posts[1].baseRev, 12, "retry must use latest rev from 409 prefs");
  assert.deepEqual(posts[1].pinnedConversationOrder, ["c-top"]);
  assert.equal(sandbox.window.mgyDesktopConversationOrder.byCreation, true, "non-mutated orderMode hydrated from 409 prefs");
});

// =============================================================================
// #F4, #F16, #F17, #F18: actions.js + v233.js + core.js
// =============================================================================
test("#F17 actions.js captures cloudDraftDesc BEFORE markSentLocal for both immediate and queued sends", async () => {
  const rpcCalls = [];
  const callOrder = [];

  function makeActionsEnv({ isRunning }) {
    let draftExists = true;
    rpcCalls.length = 0;
    callOrder.length = 0;

    const inputEl = { value: "hello cloud draft", style: { height: "" }, blur: () => {} };
    const streamEl = { insertAdjacentHTML: () => {}, scrollTop: 0, scrollHeight: 100 };

    const sandbox = {
      console,
      Date,
      Math,
      Map,
      Set,
      Array,
      Object,
      String,
      Number,
      Boolean,
      JSON,
      Promise,
      Error,
      RegExp,
      Event: function Event(t) { this.type = t; },
      AbortController,
      setTimeout: () => 1,
      clearTimeout: () => {},
      document: {
        getElementById: (id) => (id === "chat-input" ? inputEl : (id === "messages-stream" ? streamEl : null)),
      },
      activeCascadeId: "cid-1",
      activeDraftSession: null,
      activeModel: "MODEL_TEST",
      pendingImages: [],
      pendingAttachments: [],
      draftDebounceTimer: null,
      currentTrajectories: { "cid-1": {} },
      sessionStepsCache: {},
      activeWs: { readyState: 1 },
      WebSocket: { OPEN: 1 },
      autoFollowStream: true,
      userIsNearBottom: true,
      currentCanProceed: false,
      isCascadeRunning: () => isRunning,
      getSelectedSlashCommands: () => [],
      buildSendItems: (txt) => [{ text: txt }],
      slashDisplayText: (txt) => txt,
      clearSelectedSlash: () => {},
      renderImagePreviews: () => {},
      updateProceedButton: () => {},
      updateContinueButton: () => {},
      updateChatControls: () => {},
      escapeHtml: (s) => String(s ?? ""),
      DraftManager: { clear: () => {}, get: () => "", set: () => {} },
      LocalQueueManager: {
        queue: [],
        enqueue: () => "q-local-1",
        registerInFlight: () => {},
        isCancelled: () => false,
        markDelivered: () => {},
        clearInFlight: () => {},
      },
      MgyDraftsSync: {
        scopeForConversation: (cid) => `conv:${cid}`,
        getCloudDraftSendDescriptor: (scope) => {
          callOrder.push("getCloudDraftSendDescriptor");
          return draftExists ? { scopeKey: scope, rev: 9 } : null;
        },
        markSentLocal: () => {
          callOrder.push("markSentLocal");
          draftExists = false;
        },
      },
      rpc: async (method, payload, headers) => {
        rpcCalls.push({ method, payload, headers });
        return { ok: true };
      },
    };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(actionsSource, sandbox, { filename: "web/js/actions.js" });
    return sandbox;
  }

  // Immediate send path
  const immediateEnv = makeActionsEnv({ isRunning: false });
  await immediateEnv.sendMessage();
  assert.deepEqual(callOrder, ["getCloudDraftSendDescriptor", "markSentLocal"]);
  assert.equal(rpcCalls.length, 1);
  assert.equal(rpcCalls[0].payload.useCloudDraft, true);
  assert.equal(rpcCalls[0].payload.draftRev, 9);

  // Queued send path
  const queuedEnv = makeActionsEnv({ isRunning: true });
  await queuedEnv.sendMessage();
  assert.deepEqual(callOrder, ["getCloudDraftSendDescriptor", "markSentLocal"]);
  assert.equal(rpcCalls.length, 1);
  assert.equal(rpcCalls[0].payload.useCloudDraft, true);
  assert.equal(rpcCalls[0].payload.draftRev, 9);
  assert.equal(rpcCalls[0].payload.deliveryStrategy, 2);
});

test("#F4 and #F16 /btw waits for uploading images, partitions mediaAttachmentIds, and sends X-Client-Message-Id", async () => {
  const btwFetchCalls = [];
  const toasts = [];

  const v233Sandbox = {
    console,
    Date,
    Math,
    Map,
    Set,
    Array,
    Object,
    String,
    Number,
    Boolean,
    JSON,
    Promise,
    Error,
    RegExp,
    URL,
    encodeURIComponent,
    setTimeout: () => 1,
    clearTimeout: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    document: {
      readyState: "complete",
      documentElement: { removeAttribute: () => {}, setAttribute: () => {}, getAttribute: () => "" },
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      body: { appendChild: () => {} },
    },
    localStorage: createMemStorage(),
    location: { origin: "https://example.invalid" },
    activeCascadeId: "parent-1",
    activeModel: "MODEL_A",
    fetch: async (url, init = {}) => {
      btwFetchCalls.push({ url: String(url), headers: init.headers || {}, body: JSON.parse(init.body || "{}") });
      return { ok: true, json: async () => ({ cascadeId: "side-1" }) };
    },
    showToast: (m) => toasts.push(m),
    loadConversations: () => {},
    navigateTo: () => {},
  };
  v233Sandbox.window = v233Sandbox;
  vm.createContext(v233Sandbox);
  vm.runInContext(v233Source, v233Sandbox, { filename: "web/js/v233.js" });

  const inputEl = { value: "/btw inspect this screenshot", style: { height: "" } };
  const actionsSandbox = {
    console,
    Date,
    Math,
    Map,
    Set,
    Array,
    Object,
    String,
    Number,
    Boolean,
    JSON,
    Promise,
    Error,
    RegExp,
    Event: function Event(t) { this.type = t; },
    setTimeout: () => 1,
    clearTimeout: () => {},
    document: { getElementById: (id) => (id === "chat-input" ? inputEl : null) },
    activeCascadeId: "parent-1",
    activeDraftSession: null,
    pendingImages: [{ uploading: true, name: "wait.png" }],
    pendingAttachments: [],
    draftDebounceTimer: null,
    isCascadeRunning: () => false,
    renderImagePreviews: () => {},
    updateChatControls: () => {},
    DraftManager: { clear: () => {} },
    showToast: (m) => toasts.push(m),
    V233: v233Sandbox.window.V233,
  };
  actionsSandbox.window = actionsSandbox;
  vm.createContext(actionsSandbox);
  vm.runInContext(actionsSource, actionsSandbox, { filename: "web/js/actions.js" });

  // 1. Must block /btw while an image is still uploading
  await actionsSandbox.sendMessage();
  assert.equal(btwFetchCalls.length, 0, "must not send /btw while image is uploading");
  assert.equal(toasts.length, 1);

  // 2. Once uploaded, must partition attachmentId into mediaAttachmentIds and send X-Client-Message-Id
  actionsSandbox.pendingImages = [
    { uploading: false, attachmentId: "att_img_1", mimeType: "image/png" },
    { uploading: false, base64Data: "aW5saW5l", mimeType: "image/jpeg" },
  ];
  actionsSandbox.pendingAttachments = [{ uploading: false, id: "att_file_1" }];
  await actionsSandbox.sendMessage();

  assert.equal(btwFetchCalls.length, 1);
  assert.equal(btwFetchCalls[0].url, "/gateway/btw/start");
  assert.match(btwFetchCalls[0].headers["X-Client-Message-Id"], /^web-btw-/);
  assert.deepEqual(Array.from(btwFetchCalls[0].body.mediaAttachmentIds), ["att_img_1"]);
  assert.equal(btwFetchCalls[0].body.media.length, 1);
  assert.equal(btwFetchCalls[0].body.media[0].inlineData, "aW5saW5l");
  assert.deepEqual(Array.from(btwFetchCalls[0].body.attachments, (a) => a.id), ["att_file_1"]);
});

test("#F18 core.js rpc() attaches isTimeout/code on 502/504/524 and AbortError, and actions.js detects all 8 locales", async () => {
  // 1. Test core.js rpc() timeout flagging (even without ErrorDiagnostics loaded)
  let nextFetchBehavior = async () => ({ ok: false, status: 504, statusText: "Gateway Timeout", headers: new Map(), json: async () => ({}) });
  const coreSandbox = {
    console,
    Date,
    Math,
    Map,
    Set,
    Array,
    Object,
    String,
    Number,
    Boolean,
    JSON,
    Promise,
    Error,
    RegExp,
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    localStorage: createMemStorage(),
    document: {
      addEventListener: () => {},
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      visibilityState: "visible",
    },
    navigator: { onLine: true },
    location: { origin: "https://example.invalid", protocol: "https:", host: "example.invalid" },
    addEventListener: () => {},
    fetch: (...args) => nextFetchBehavior(...args),
  };
  coreSandbox.window = coreSandbox;
  coreSandbox.self = coreSandbox;
  vm.createContext(coreSandbox);
  vm.runInContext(coreSource, coreSandbox, { filename: "web/js/core.js" });

  await assert.rejects(
    () => coreSandbox.rpc("SendUserCascadeMessage", {}),
    (err) => err.isTimeout === true && err.code === "gateway_timeout"
  );

  nextFetchBehavior = async () => {
    const e = new Error("The user aborted a request.");
    e.name = "AbortError";
    throw e;
  };
  await assert.rejects(
    () => coreSandbox.rpc("SendUserCascadeMessage", {}),
    (err) => err.isTimeout === true && err.code === "gateway_timeout"
  );

  // 2. Test actions.js isSendTimeoutOrDispatchedError across structured flags & all 8 locales
  const actionsSandbox = {
    console,
    Date,
    Math,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    setTimeout: () => 1,
    clearTimeout: () => {},
  };
  actionsSandbox.window = actionsSandbox;
  vm.createContext(actionsSandbox);
  vm.runInContext(actionsSource, actionsSandbox, { filename: "web/js/actions.js" });

  assert.equal(actionsSandbox.isSendTimeoutOrDispatchedError({ isTimeout: true, message: "opaque" }), true);
  assert.equal(actionsSandbox.isSendTimeoutOrDispatchedError({ code: "gateway_timeout", message: "opaque" }), true);
  assert.equal(actionsSandbox.isSendTimeoutOrDispatchedError(new Error("HTTP 400 Bad Request")), false);
  for (const phrase of [
    "Request timed out",
    "指令已成功送达服务器，但等待响应超时",
    "指令已成功送達伺服器，但等待回應逾時",
    "指示はサーバーに届きましたが、応答がタイムアウトしました",
    "명령이 서버에 도달했지만 응답 시간이 초과되었어요",
    "O comando chegou ao servidor, mas a resposta expirou",
    "Komut sunucuya ulaştı ancak yanıt zaman aşımına uğradı",
    "Lệnh đã tới máy chủ nhưng hết thời gian chờ phản hồi",
  ]) {
    assert.equal(
      actionsSandbox.isSendTimeoutOrDispatchedError(new Error(phrase)),
      true,
      `actions.js must recognize localized timeout: ${phrase}`
    );
  }
});

// =============================================================================
// #F31: init.js MgyDiagLogs.sanitize redacts all expanded secret patterns
// =============================================================================
test("#F31 init.js sanitizeDiag masks relay/OAuth/JWT/API/GitHub tokens, CLI flags, and email local-parts", () => {
  const start = initSource.indexOf("const sanitizeDiag = (raw) =>");
  assert.ok(start > 0, "sanitizeDiag must exist in web/js/init.js");
  const end = initSource.indexOf(";\n", start);
  const snippet = initSource.slice(start, end + 1) + "\nthis.sanitizeDiag = sanitizeDiag;";

  const sandbox = { String };
  vm.createContext(sandbox);
  vm.runInContext(snippet, sandbox, { filename: "web/js/init.js#sanitizeDiag" });

  const input = [
    "relay=mgyr1.payload123.sig456",
    "tok_abc123456789",
    "ya29.a0AfH6SM_ACCESS_SECRET",
    "1//04abcDEF_REFRESH_SECRET",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV",
    "sk-proj-secretKey123456",
    "rk_live_secretKey123456",
    "pk_live_secretKey123456",
    "AIzaSySecretGoogleKey1234567890",
    "ghp_githubPersonalToken12345",
    "ghr_githubRefreshToken12345",
    "--csrf_token myCsrfSecret999",
    "--auth-token=myEqSecret888",
    "user bob.jones@company.org signed in",
  ].join(" ");

  const out = sandbox.sanitizeDiag(input);
  for (const leaked of [
    "mgyr1.payload123",
    "tok_abc123456789",
    "ya29.a0AfH6SM_ACCESS_SECRET",
    "1//04abcDEF_REFRESH_SECRET",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
    "sk-proj-secretKey123456",
    "rk_live_secretKey123456",
    "pk_live_secretKey123456",
    "AIzaSySecretGoogleKey1234567890",
    "ghp_githubPersonalToken12345",
    "ghr_githubRefreshToken12345",
    "myCsrfSecret999",
    "myEqSecret888",
    "bob.jones@company.org",
  ]) {
    assert.equal(out.includes(leaked), false, `sanitizeDiag leaked: ${leaked}\nOutput: ${out}`);
  }
  assert.match(out, /b\*\*\*@company\.org/);
});

// =============================================================================
// Live Typing Protection & Async Media Handoff (drafts_sync.js + actions.js)
// =============================================================================
test("drafts_sync.js protects actively typed draft from superseded_by_sent & enables cloudDraftSend on pullScope", async () => {
  const draftsSyncSource = fs.readFileSync(path.join(__dirname, "js/shared/drafts_sync.js"), "utf8");
  const putCalls = [];
  let activeText = "";
  const fakeFetch = async (url, init = {}) => {
    const method = (init.method || "GET").toUpperCase();
    if (method === "GET" && String(url).includes("scopeKey=conv%3Acid-1")) {
      return new Response(
        JSON.stringify({
          globalRev: 10,
          cloudDraftSend: true,
          draft: {
            scopeKey: "conv:cid-1",
            rev: 10,
            globalRev: 10,
            text: "synced text",
            attachments: [],
            deleted: false,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (method === "PUT") {
      const body = JSON.parse(String(init.body || "{}"));
      putCalls.push(body);
      if (putCalls.length === 1) {
        return new Response(
          JSON.stringify({
            status: "superseded_by_sent",
            globalRev: 11,
            cloudDraftSend: true,
            draft: {
              scopeKey: body.scopeKey,
              rev: 11,
              globalRev: 11,
              text: "",
              deleted: true,
              deletedReason: "sent",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(
        JSON.stringify({
          status: "ok",
          globalRev: 12,
          cloudDraftSend: true,
          draft: {
            scopeKey: body.scopeKey,
            rev: 12,
            globalRev: 12,
            text: body.text,
            attachments: [],
            deleted: false,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return new Response(JSON.stringify({ globalRev: 10, drafts: {} }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const timers = [];
  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    URL,
    URLSearchParams,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Promise,
    Error,
    setTimeout: (fn, ms) => {
      timers.push({ fn, ms });
      return timers.length;
    },
    clearTimeout: () => {},
    fetch: fakeFetch,
    localStorage: createMemStorage(),
    navigator: { userAgent: "Mozilla/5.0 (iPhone)" },
    addEventListener: () => {},
    document: {
      readyState: "complete",
      visibilityState: "visible",
      addEventListener: () => {},
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(draftsSyncSource, sandbox, { filename: "web/js/shared/drafts_sync.js" });

  const ds = sandbox.MgyDraftsSync;
  ds.setActiveComposerProvider(() => ({
    scopeKey: "conv:cid-1",
    focused: true,
    text: activeText,
  }));

  // 1. pullScope sets supportsCloudDraftSend=true
  await ds.pullScope("conv:cid-1");
  const cloudDesc = ds.getCloudDraftSendDescriptor("conv:cid-1", { text: "synced text" });
  assert.ok(cloudDesc && cloudDesc.rev === 10, "pullScope must enable cloudDraftSend descriptor");

  // 2. Active user typing "sssssss" pushed with stale baseRev gets superseded_by_sent -> MUST NOT wipe; rebases with force=true!
  activeText = "sssssss";
  ds.updateText("conv:cid-1", "sssssss", null, { immediate: true });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(ds.getDraft("conv:cid-1")?.text, "sssssss", "active typing must NOT be wiped on superseded_by_sent");
  // Drain scheduled force rebase timer
  while (timers.length > 0) {
    const t = timers.shift();
    if (t.ms === 0) t.fn();
  }
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(putCalls.length, 2, "must rebase-push once with force=true");
  assert.equal(putCalls[1].force, true);
  assert.equal(putCalls[1].text, "sssssss");
  assert.equal(ds.getDraft("conv:cid-1")?.text, "sssssss");
});

test("actions.js sends X-Mgy-Async-Media-Send: 1 for cloud-draft and media attachment sends", async () => {
  const rpcCalls = [];
  const actionsSandbox = {
    console,
    Date,
    Math,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    setTimeout: () => 1,
    clearTimeout: () => {},
    rpc: async (method, payload, headers, opts) => {
      rpcCalls.push({ method, payload, headers, opts });
      return { accepted: true, async: true };
    },
  };
  actionsSandbox.window = actionsSandbox;
  vm.createContext(actionsSandbox);
  vm.runInContext(actionsSource, actionsSandbox, { filename: "web/js/actions.js" });

  await actionsSandbox.sendUserCascadeMessageWithCloudFallback(
    { cascadeId: "cid-1", items: [{ text: "hi" }], attachments: [{ id: "abcd1234abcd1234" }] },
    { scopeKey: "conv:cid-1", rev: 5 },
    { "X-Client-Message-Id": "msg-1" }
  );
  assert.equal(rpcCalls.length, 1);
  assert.equal(rpcCalls[0].headers["X-Mgy-Async-Media-Send"], "1");
  assert.equal(rpcCalls[0].headers["X-Client-Message-Id"], "msg-1");
  assert.equal(rpcCalls[0].payload.useCloudDraft, true);

  // Plain text without media/cloud draft must NOT set X-Mgy-Async-Media-Send
  await actionsSandbox.sendUserCascadeMessageWithCloudFallback(
    { cascadeId: "cid-1", items: [{ text: "plain text only" }] },
    null,
    { "X-Client-Message-Id": "msg-2" }
  );
  assert.equal(rpcCalls.length, 2);
  assert.equal(rpcCalls[1].headers["X-Mgy-Async-Media-Send"], undefined);
});

test("Scheme A message timestamps: smart dividers, AI duration, action copy-time pill, and turn outline time", () => {
  const chatSource = fs.readFileSync(path.join(__dirname, "js/chat.js"), "utf8");
  const msgmenuSource = fs.readFileSync(path.join(__dirname, "js/msgmenu.js"), "utf8");
  const outlineSource = fs.readFileSync(path.join(__dirname, "js/shared/turn_outline.js"), "utf8");

  const listeners = new Map();
  const mockListEl = { innerHTML: "", querySelectorAll: () => [] };
  const mockHead = { appendChild: () => {} };
  const makeMockEl = () => ({
    id: "",
    className: "",
    innerHTML: "",
    textContent: "",
    setAttribute: () => {},
    addEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
    classList: { add: () => {}, remove: () => {}, contains: () => false },
  });
  const mockDoc = {
    readyState: "complete",
    head: mockHead,
    body: { appendChild: () => {} },
    getElementById: (id) => (id === "mgy-outline-list" ? mockListEl : null),
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: makeMockEl,
    addEventListener: (k, fn) => listeners.set(k, fn),
  };

  const sandbox = {
    console,
    Date,
    Math,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    JSON,
    RegExp,
    encodeURIComponent,
    setTimeout: () => 1,
    clearTimeout: () => {},
    requestAnimationFrame: (fn) => fn(),
    document: mockDoc,
    t: (s) => s,
    escapeHtml: (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"),
    getCachedMarkdown: (s) => `<p>${s}</p>`,
    isCascadeScheduledTask: () => false,
    activeCascadeId: "cid-ts-1",
    currentTrajectories: {},
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(msgmenuSource, sandbox, { filename: "web/js/msgmenu.js" });
  vm.runInContext(chatSource, sandbox, { filename: "web/js/chat.js" });
  vm.runInContext(outlineSource, sandbox, { filename: "web/js/shared/turn_outline.js" });

  const mt = sandbox.MgyMessageTime;
  assert.ok(mt, "MgyMessageTime must be exposed");

  const now = new Date(2026, 11, 5, 16, 30, 0);
  const t1 = new Date(2026, 11, 5, 16, 20, 5).toISOString();
  const t2 = new Date(2026, 11, 5, 16, 21, 2).toISOString(); // 57s later -> no new divider
  const t3 = new Date(2026, 11, 5, 16, 27, 10).toISOString(); // >5min later -> new divider
  const yesterday = new Date(2026, 11, 4, 9, 5, 3).toISOString();
  const lastYear = new Date(2025, 0, 15, 8, 9, 10).toISOString();

  assert.equal(mt.dividerLabel(t1, "", now), "16:20");
  assert.equal(mt.dividerLabel(t2, t1, now), "");
  assert.equal(mt.dividerLabel(t3, t2, now), "16:27");
  assert.equal(mt.dividerLabel(yesterday, "", now), "昨天 09:05");
  assert.equal(mt.dividerLabel(lastYear, "", now), "2025-01-15 08:09");
  assert.equal(mt.railTimeLabel(t2), "16:21:02");
  assert.equal(mt.durationLabel(57_000), "用时 57s");
  assert.equal(mt.durationLabel(72_000), "用时 1m12s");
  assert.equal(mt.fullMenuHeader(t2, 57_000), "2026-12-05 16:21:02 · 用时 57s");

  // groupSteps + decorateItemsWithTimestamps + generateItemHtml
  const steps = [
    {
      type: "CORTEX_STEP_TYPE_USER_INPUT",
      metadata: { createdAt: t1 },
      userInput: { userResponse: "Hello", items: [{ text: "Hello" }] },
    },
    {
      type: "CORTEX_STEP_TYPE_PLANNER_RESPONSE",
      metadata: { createdAt: t1, completedAt: t2 },
      plannerResponse: { response: "Hi there!" },
    },
    {
      type: "CORTEX_STEP_TYPE_USER_INPUT",
      metadata: { createdAt: t3 },
      userInput: { userResponse: "Follow up", items: [{ text: "Follow up" }] },
    },
  ];
  const items = sandbox.groupSteps(steps, 0);
  sandbox.decorateItemsWithTimestamps(items);
  assert.equal(items.length, 3);
  assert.equal(items[0]._railTime, "16:20:05");
  assert.ok(items[0]._timeDivider.endsWith("16:20"));
  assert.equal(items[1]._timeDivider, "");
  assert.equal(items[1].durationMs, 57_000);
  assert.equal(items[1]._durationLabel, "用时 57s");
  assert.ok(items[2]._timeDivider.endsWith("16:27"));

  const agentHtml = sandbox.generateItemHtml(items[1], false, false, false);
  assert.ok(agentHtml.includes("msg-swipe-stage"), "agent row must include swipe stage");
  assert.ok(agentHtml.includes("msg-time-rail"), "agent row must include time rail");
  assert.ok(agentHtml.includes("16:21:02"), "agent time rail must show seconds");
  assert.ok(agentHtml.includes("用时 57s"), "agent time rail must show AI duration");
  assert.ok(agentHtml.includes('data-msg-action="copy-time"'), "agent actions must include copy-time pill");

  // turn_outline.js preserves timestamp and renders .mgy-outline-turn-time
  sandbox.MgyTurnOutline.update("cid-ts-1", [
    { turnNumber: 1, stepIndex: 0, prompt: "First turn", timestamp: t1 },
    { turnNumber: 2, stepIndex: 2, prompt: "Second turn", timestamp: t3 },
  ]);
  sandbox.MgyTurnOutline.openSheet();
  assert.ok(mockListEl.innerHTML.includes("mgy-outline-turn-time"), "turn outline must render timestamp");
  assert.ok(mockListEl.innerHTML.includes("16:20") && mockListEl.innerHTML.includes("16:27"), "turn outline must show minute-precision timestamps");
});
