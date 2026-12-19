import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const start = html.indexOf("      window.doForceUpdate = async function () {");
const end = html.indexOf("\n      };", start) + "\n      };".length;
assert.ok(start >= 0 && end > start);
const updateCode = html.slice(start, end);

function setup({ online = true, cacheKeys = async () => ["klapsentouren-cache-old", "other-app"] } = {}) {
  const deleted = [], loading = [], messages = [], timers = [];
  let destination, updates = 0;
  const caches = { keys: cacheKeys, delete: async (key) => { deleted.push(key); } };
  const window = {
    caches,
    closeConfirmModal() {},
    showLoading: (state) => loading.push(state),
    showAppModal: (...args) => messages.push(args),
    location: { href: "https://example.test/index.html?old=1#rezepte", replace: (url) => { destination = url; } },
  };
  const navigator = { onLine: online, serviceWorker: { getRegistration: async () => ({ update: async () => { updates++; } }) } };
  const context = { window, navigator, caches, URL, console, setTimeout: (callback) => { timers.push(callback); return timers.length; }, clearTimeout() {} };
  vm.runInNewContext(updateCode, context);
  return { window, deleted, loading, messages, timers, get destination() { return destination; }, get updates() { return updates; } };
}

test("Aktualisierung löscht nur App-Caches und behält den Deep-Link", async () => {
  const app = setup();
  await app.window.doForceUpdate();
  assert.deepEqual(app.deleted, ["klapsentouren-cache-old"]);
  assert.equal(app.updates, 1);
  const url = new URL(app.destination);
  assert.equal(url.hash, "#rezepte");
  assert.equal(url.searchParams.get("old"), "1");
  assert.ok(url.searchParams.get("u"));
});

test("eine hängende Browseroperation blockiert das Neuladen nicht", async () => {
  const app = setup({ cacheKeys: () => new Promise(() => {}) });
  const update = app.window.doForceUpdate();
  app.timers[0]();
  await update;
  assert.ok(app.destination);
});

test("offline bleiben Cache und Service Worker erhalten", async () => {
  const app = setup({ online: false });
  await app.window.doForceUpdate();
  assert.equal(app.destination, undefined);
  assert.equal(app.updates, 0);
  assert.deepEqual(app.deleted, []);
  assert.equal(app.messages[0][0], "Keine Verbindung");
});
