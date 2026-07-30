const { v4: uuidv4 } = require('uuid');

function createTransaction({ userId, type, category, amount, date, description = '' }) {
  const now = new Date().toISOString();
  return {
    id: uuidv4(),
    userId,
    type, // 'income' | 'expense'
    category,
    amount,
    description,
    date: date || now,
    createdAt: now,
    updatedAt: now,
  };
}

module.exports = { createTransaction };
