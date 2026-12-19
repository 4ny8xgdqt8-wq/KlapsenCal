// Ausgaben und Zahlungen werden in Cent gespeichert, damit die Summe exakt bleibt.
export const expenseFamilies = {
  Zalewski: ["Mone", "Peter", "Alexander"],
  Schwabschmi: ["Nic", "Tristan", "Daniel", "Dani"],
  Tornau: ["Simon", "Emily", "Tanja", "Thorsten"],
};

export function expenseShares(entry) {
  const people = Object.entries(expenseFamilies).flatMap(([family, members]) => members.map((person) => ({ family, person })));
  const selected = people.filter(({ person }) => (entry.people || []).includes(person));
  const shares = {};
  if (!selected.length) return shares;
  const base = Math.floor(entry.cents / selected.length);
  const remainder = entry.cents % selected.length;
  selected.forEach(({ family }, index) => { shares[family] = (shares[family] || 0) + base + (index < remainder ? 1 : 0); });
  return shares;
}

export function calculateExpenseBalances(entries) {
  const names = Object.keys(expenseFamilies);
  const balances = Object.fromEntries(names.map((name) => [name, 0]));
  const debts = Object.fromEntries(names.map((name) => [name, Object.fromEntries(names.map((other) => [other, 0]))]));
  for (const entry of entries) {
    if (!Number.isSafeInteger(entry.cents) || entry.cents <= 0) continue;
    if (entry.type === "expense" && names.includes(entry.payer) && Array.isArray(entry.people)) {
      const shares = expenseShares(entry);
      for (const [family, amount] of Object.entries(shares)) {
        if (family === entry.payer || entry.paidBy?.[family]) continue;
        balances[entry.payer] += amount;
        balances[family] -= amount;
        debts[family][entry.payer] += amount;
      }
    } else if (entry.type === "payment" && names.includes(entry.from) && names.includes(entry.to) && entry.from !== entry.to) {
      balances[entry.from] += entry.cents;
      balances[entry.to] -= entry.cents;
      debts[entry.to][entry.from] += entry.cents;
    }
  }
  return { names, balances, debts };
}
