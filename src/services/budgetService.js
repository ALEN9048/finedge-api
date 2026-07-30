const FileStore = require('../utils/fileStore');
const { createBudget } = require('../models/budgetModel');
const { NotFoundError, ConflictError } = require('../utils/errors');

const budgetStore = new FileStore('budgets.json');

async function setBudget({ userId, month, monthlyGoal, savingsTarget }) {
  const existing = await budgetStore.findOne(
    (b) => b.userId === userId && b.month === month
  );
  if (existing) {
    throw new ConflictError(`Budget for ${month} already exists. Use PATCH to update it.`);
  }
  const budget = createBudget({ userId, month, monthlyGoal, savingsTarget });
  await budgetStore.insert(budget);
  return budget;
}

async function getBudgets({ userId } = {}) {
  return budgetStore.findAll((b) => !userId || b.userId === userId);
}

async function updateBudget(id, updates) {
  const updated = await budgetStore.updateOne((b) => b.id === id, updates);
  if (!updated) throw new NotFoundError('Budget not found');
  return updated;
}

module.exports = { setBudget, getBudgets, updateBudget };
