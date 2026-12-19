import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

// Die App lädt dieses Browser-Modul ohne package.json als ES-Modul.
const source = await readFile(new URL("../js/expenses.js", import.meta.url), "utf8");
const { expenseShares, calculateExpenseBalances } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
);

test("verteilt Cent vollständig auf Personen und fasst Familien zusammen", () => {
  const shares = expenseShares({
    cents: 100,
    people: ["Mone", "Peter", "Nic"],
  });
  assert.deepEqual(shares, { Zalewski: 67, Schwabschmi: 33 });
  assert.equal(Object.values(shares).reduce((sum, amount) => sum + amount, 0), 100);
});

test("liefert ohne bekannte Teilnehmer keine Anteile", () => {
  assert.deepEqual(expenseShares({ cents: 100, people: [] }), {});
  assert.deepEqual(expenseShares({ cents: 100, people: ["Unbekannt"] }), {});
});

test("berücksichtigt bezahlte Anteile und den eigenen Anteil des Zahlers", () => {
  const { balances, debts } = calculateExpenseBalances([{
    type: "expense",
    payer: "Zalewski",
    cents: 300,
    people: ["Mone", "Nic", "Simon"],
    paidBy: { Tornau: true },
  }]);
  assert.deepEqual(balances, { Zalewski: 100, Schwabschmi: -100, Tornau: 0 });
  assert.equal(debts.Schwabschmi.Zalewski, 100);
  assert.equal(debts.Tornau.Zalewski, 0);
});

test("verrechnet Zahlungen mit offenen Beträgen", () => {
  const { balances, debts } = calculateExpenseBalances([
    { type: "expense", payer: "Zalewski", cents: 100, people: ["Nic"] },
    { type: "payment", from: "Schwabschmi", to: "Zalewski", cents: 40 },
  ]);
  assert.deepEqual(balances, { Zalewski: 60, Schwabschmi: -60, Tornau: 0 });
  assert.equal(debts.Schwabschmi.Zalewski - debts.Zalewski.Schwabschmi, 60);
});

test("ignoriert ungültige Beträge, Familien und Zahlungen an sich selbst", () => {
  const { balances } = calculateExpenseBalances([
    { type: "expense", payer: "Zalewski", cents: 0, people: ["Nic"] },
    { type: "expense", payer: "Zalewski", cents: -1, people: ["Nic"] },
    { type: "expense", payer: "Zalewski", cents: 1.5, people: ["Nic"] },
    { type: "expense", payer: "Unbekannt", cents: 100, people: ["Nic"] },
    { type: "payment", from: "Zalewski", to: "Zalewski", cents: 100 },
    { type: "payment", from: "Unbekannt", to: "Zalewski", cents: 100 },
  ]);
  assert.deepEqual(balances, { Zalewski: 0, Schwabschmi: 0, Tornau: 0 });
});
