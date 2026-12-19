import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

test("lädt ausgelagerte Module vor und liefert sie bei fehlendem Netzwerk aus", async () => {
  const source = await readFile(new URL("../sw.js", import.meta.url), "utf8");
  const handlers = {};
  const stored = new Map();
  const cache = {
    async addAll(requests) { for (const request of requests) stored.set(request.url, `cached:${request.url}`); },
    async add() {},
  };
  class MockRequest {
    constructor(url) { this.url = new URL(url, "https://example.test/").href; }
  }
  const context = {
    URL, Request: MockRequest, console: { log() {}, warn() {} },
    caches: {
      open: async () => cache,
      match: async (request) => stored.get(request.url),
    },
    fetch: async () => { throw new Error("offline"); },
    self: {
      location: { origin: "https://example.test" },
      addEventListener: (name, handler) => { handlers[name] = handler; },
      skipWaiting: async () => {},
    },
  };
  vm.runInNewContext(source, context);
  let pending;
  handlers.install({ waitUntil: (promise) => { pending = promise; } });
  await pending;
  for (const path of ["expenses.js", "recurrence.js", "recipes.js"]) {
    const request = { url: `https://example.test/js/${path}` };
    handlers.fetch({ request, respondWith: (promise) => { pending = promise; } });
    assert.equal(await pending, `cached:${request.url}`);
  }
});
