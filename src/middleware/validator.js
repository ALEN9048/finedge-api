const { ValidationError } = require('../utils/errors');

const ALLOWED_TYPES = ['income', 'expense'];

function validateTransaction(req, res, next) {
  const { type, amount, category, date } = req.body;
  const errors = [];

  if (!type || !ALLOWED_TYPES.includes(type)) {
    errors.push(`"type" is required and must be one of: ${ALLOWED_TYPES.join(', ')}`);
  }
  if (amount === undefined || typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
    errors.push('"amount" is required and must be a positive number');
  }
  if (category !== undefined && typeof category !== 'string') {
    errors.push('"category" must be a string');
  }
  if (date !== undefined && Number.isNaN(new Date(date).getTime())) {
    errors.push('"date" must be a valid date string');
  }

  if (errors.length) {
    return next(new ValidationError('Invalid transaction data', errors));
  }
  next();
}

// PATCH allows partial updates, so only validate fields that are present.
function validateTransactionUpdate(req, res, next) {
  const { type, amount, date } = req.body;
  const errors = [];

  if (type !== undefined && !ALLOWED_TYPES.includes(type)) {
    errors.push(`"type" must be one of: ${ALLOWED_TYPES.join(', ')}`);
  }
  if (amount !== undefined && (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0)) {
    errors.push('"amount" must be a positive number');
  }
  if (date !== undefined && Number.isNaN(new Date(date).getTime())) {
    errors.push('"date" must be a valid date string');
  }

  if (errors.length) {
    return next(new ValidationError('Invalid transaction update data', errors));
  }
  next();
}

function validateUser(req, res, next) {
  const { name, email, password } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.push('"name" is required');
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('"email" is required and must be a valid email address');
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('"password" is required and must be at least 6 characters');
  }

  if (errors.length) {
    return next(new ValidationError('Invalid user data', errors));
  }
  next();
}

function validateBudget(req, res, next) {
  const { month, monthlyGoal, savingsTarget } = req.body;
  const errors = [];

  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    errors.push('"month" is required and must be in YYYY-MM format');
  }
  if (monthlyGoal === undefined || typeof monthlyGoal !== 'number' || monthlyGoal < 0) {
    errors.push('"monthlyGoal" is required and must be a non-negative number');
  }
  if (savingsTarget !== undefined && (typeof savingsTarget !== 'number' || savingsTarget < 0)) {
    errors.push('"savingsTarget" must be a non-negative number');
  }

  if (errors.length) {
    return next(new ValidationError('Invalid budget data', errors));
  }
  next();
}

module.exports = {
  validateTransaction,
  validateTransactionUpdate,
  validateUser,
  validateBudget,
};
