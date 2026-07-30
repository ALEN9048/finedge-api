const { v4: uuidv4 } = require('uuid');

function createBudget({ userId, month, monthlyGoal, savingsTarget = 0 }) {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    userId,
    month, // 'YYYY-MM'
    monthlyGoal,
    savingsTarget,
    createdAt: now,
    updatedAt: now,
  };
}

module.exports = { createBudget };
