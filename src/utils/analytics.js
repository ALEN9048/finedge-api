/**
 * Pure functions that operate on an array of transactions.
 * Kept separate from services so they're easy to unit test.
 */

function computeSummary(transactions) {
  const totals = transactions.reduce(
    (acc, tx) => {
      if (tx.type === 'income') acc.totalIncome += tx.amount;
      else if (tx.type === 'expense') acc.totalExpense += tx.amount;
      return acc;
    },
    { totalIncome: 0, totalExpense: 0 }
  );

  return {
    totalIncome: round2(totals.totalIncome),
    totalExpense: round2(totals.totalExpense),
    balance: round2(totals.totalIncome - totals.totalExpense),
    transactionCount: transactions.length,
  };
}

function filterByCategory(transactions, category) {
  if (!category) return transactions;
  return transactions.filter(
    (tx) => tx.category?.toLowerCase() === category.toLowerCase()
  );
}

function filterByDateRange(transactions, from, to) {
  return transactions.filter((tx) => {
    const txDate = new Date(tx.date).getTime();
    if (from && txDate < new Date(from).getTime()) return false;
    if (to && txDate > new Date(to).getTime()) return false;
    return true;
  });
}

function monthlyTrends(transactions) {
  const buckets = {};
  for (const tx of transactions) {
    const month = new Date(tx.date).toISOString().slice(0, 7); // YYYY-MM
    if (!buckets[month]) {
      buckets[month] = { month, income: 0, expense: 0 };
    }
    if (tx.type === 'income') buckets[month].income += tx.amount;
    else if (tx.type === 'expense') buckets[month].expense += tx.amount;
  }
  return Object.values(buckets)
    .map((b) => ({
      ...b,
      income: round2(b.income),
      expense: round2(b.expense),
      net: round2(b.income - b.expense),
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

module.exports = {
  computeSummary,
  filterByCategory,
  filterByDateRange,
  monthlyTrends,
};
