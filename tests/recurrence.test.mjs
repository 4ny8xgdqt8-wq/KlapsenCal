import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

// Die App lädt dieses Browser-Modul ohne package.json als ES-Modul.
const source = await readFile(new URL("../js/recurrence.js", import.meta.url), "utf8");
const { calculateRecurrenceDates } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
);

test("einmalige und unbekannte Wiederholungen behalten den Starttermin", () => {
  assert.deepEqual(calculateRecurrenceDates("2024-01-31", "none", "3m"), ["2024-01-31"]);
  assert.deepEqual(calculateRecurrenceDates("2024-01-31", "unknown", "3m"), ["2024-01-31"]);
});

test("monatliche Termine am Monatsende berücksichtigen das Schaltjahr", () => {
  assert.deepEqual(calculateRecurrenceDates("2024-01-31", "monthly", "3m"), [
    "2024-01-31", "2024-02-29", "2024-03-31", "2024-04-30",
  ]);
  assert.deepEqual(calculateRecurrenceDates("2025-01-31", "monthly", "3m"), [
    "2025-01-31", "2025-02-28", "2025-03-31", "2025-04-30",
  ]);
});

test("wöchentliche und zweiwöchentliche Termine überqueren den Jahreswechsel", () => {
  assert.deepEqual(calculateRecurrenceDates("2024-12-25", "weekly", "3m").slice(0, 3), [
    "2024-12-25", "2025-01-01", "2025-01-08",
  ]);
  assert.deepEqual(calculateRecurrenceDates("2024-12-25", "biweekly", "3m").slice(0, 3), [
    "2024-12-25", "2025-01-08", "2025-01-22",
  ]);
});

test("zweimonatliche Termine nutzen ersatzweise den letzten Wochentag", () => {
  assert.deepEqual(calculateRecurrenceDates("2024-01-29", "every2months", "6m"), [
    "2024-01-29", "2024-03-25", "2024-05-27", "2024-07-29",
  ]);
});

test("jährlicher Termin am Schalttag fällt bisher auf den 1. März", () => {
  assert.deepEqual(calculateRecurrenceDates("2024-02-29", "yearly", "2y"), [
    "2024-02-29", "2025-03-01", "2026-03-01",
  ]);
});
