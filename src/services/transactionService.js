const FileStore = require('../utils/fileStore');
const { createTransaction } = require('../models/transactionModel');
const { NotFoundError } = require('../utils/errors');
const { suggestCategory } = require('../utils/aiHelper');
const cache = require('../utils/cache');
const {
  computeSummary,
  filterByCategory,
  filterByDateRange,
  monthlyTrends,
} = require('../utils/analytics');

const transactionStore = new FileStore('transactions.json');

function invalidateSummaryCache() {
  // Summary depends on the full transaction set, so any write clears it.
  cache.clear();
}

async function addTransaction(data) {
  const category = data.category || suggestCategory(data.description);
  const transaction = createTransaction({ ...data, category });
  await transactionStore.insert(transaction);
  invalidateSummaryCache();
  return transaction;
}

async function getAllTransactions({ userId, category, from, to } = {}) {
  let transactions = await transactionStore.findAll(
    (tx) => !userId || tx.userId === userId
  );
  transactions = filterByCategory(transactions, category);
  transactions = filterByDateRange(transactions, from, to);
  return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
}

async function getTransactionById(id) {
  const transaction = await transactionStore.findOne((tx) => tx.id === id);
  if (!transaction) throw new NotFoundError('Transaction not found');
  return transaction;
}

async function updateTransaction(id, updates) {
  const updated = await transactionStore.updateOne((tx) => tx.id === id, updates);
  if (!updated) throw new NotFoundError('Transaction not found');
  invalidateSummaryCache();
  return updated;
}

async function deleteTransaction(id) {
  const deleted = await transactionStore.deleteOne((tx) => tx.id === id);
  if (!deleted) throw new NotFoundError('Transaction not found');
  invalidateSummaryCache();
  return true;
}

async function getSummary({ userId, category, from, to } = {}) {
  const cacheKey = `summary:${userId || 'all'}:${category || ''}:${from || ''}:${to || ''}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return { ...cached, fromCache: true };
  }

  const transactions = await getAllTransactions({ userId, category, from, to });
  const summary = computeSummary(transactions);
  const trends = monthlyTrends(transactions);
  const result = { ...summary, monthlyTrends: trends, fromCache: false };

  cache.set(cacheKey, result);
  return result;
}

module.exports = {
  addTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getSummary,
};
