import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function loadBrowserModule(path) {
  const source = await readFile(new URL(path, import.meta.url), "utf8");
  return import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
}

test("Rezeptbuch lädt und filtert Einträge und speichert ein Rezept", async () => {
  const { createRecipes } = await loadBrowserModule("../js/recipes.js");
  const elements = {
    "recipe-list-container": { innerHTML: "" }, "rezepte-stat-total": {},
    "recipe-search": { value: "" }, "recipe-input-title": { value: " Testrezept " },
    "recipe-input-author": { value: "Mone" }, "recipe-is-link": { checked: true },
    "recipe-input-link": { value: "https://example.com/rezept" },
    "recipe-input-notes": { value: "Notiz" }, "recipe-modal": { style: {} },
  };
  globalThis.window = { showLoading() {}, showAppModal() {} };
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  globalThis.document = {
    getElementById: (id) => elements[id] || null,
    querySelectorAll: () => [],
  };
  let onData;
  let saved;
  const recipes = createRecipes({
    db: {}, collection: (_, name) => ({ name }), onSnapshot: (_, cb) => { onData = cb; },
    doc: (collectionRef) => ({ collectionRef }),
    setDoc: async (ref, data, options) => { saved = { ref, data, options }; },
    deleteDoc() {}, serverTimestamp: () => "timestamp",
    getAuthors: () => ["Mone"], getAuthorAvatarPath: (name) => name,
    uiIcon: () => "", escapeLokalHtml: (value) => value || "", renderEmptyState() {},
  });
  recipes.initRezepteListener();
  onData({ forEach: (callback) => [
    { id: "1", Titel: "Kuchen", Art: ["Backen"] },
    { id: "2", Titel: "Suppe", Art: ["Suppe"] },
  ].forEach((data) => callback({ id: data.id, data: () => data })) });
  assert.equal(elements["rezepte-stat-total"].textContent, 2);
  assert.match(elements["recipe-list-container"].innerHTML, /Kuchen/);
  window.filterRezepte("Suppe");
  assert.match(elements["recipe-list-container"].innerHTML, /Suppe/);
  assert.doesNotMatch(elements["recipe-list-container"].innerHTML, /Kuchen/);
  await window.saveRecipe();
  assert.equal(saved.ref.collectionRef.name, "data_rezepte");
  assert.equal(saved.data.Titel, "Testrezept");
  assert.equal(saved.data.link, "https://example.com/rezept");
  assert.deepEqual(saved.options, { merge: true });
  assert.equal(elements["recipe-modal"].style.display, "none");
});
