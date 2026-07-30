const transactionService = require('../services/transactionService');
const catchAsync = require('../utils/catchAsync');
const { generateSavingTips } = require('../utils/aiHelper');

const addTransaction = catchAsync(async (req, res) => {
  const userId = req.user?.sub || req.body.userId;
  const transaction = await transactionService.addTransaction({ ...req.body, userId });
  res.status(201).json({ success: true, data: transaction });
});

const getAllTransactions = catchAsync(async (req, res) => {
  const { category, from, to } = req.query;
  const userId = req.user?.sub || req.query.userId;
  const transactions = await transactionService.getAllTransactions({ userId, category, from, to });
  res.status(200).json({ success: true, count: transactions.length, data: transactions });
});

const getTransaction = catchAsync(async (req, res) => {
  const transaction = await transactionService.getTransactionById(req.params.id);
  res.status(200).json({ success: true, data: transaction });
});

const updateTransaction = catchAsync(async (req, res) => {
  const transaction = await transactionService.updateTransaction(req.params.id, req.body);
  res.status(200).json({ success: true, data: transaction });
});

const deleteTransaction = catchAsync(async (req, res) => {
  await transactionService.deleteTransaction(req.params.id);
  res.status(200).json({ success: true, message: 'Transaction deleted' });
});

const getSummary = catchAsync(async (req, res) => {
  const { category, from, to } = req.query;
  const userId = req.user?.sub || req.query.userId;
  const summary = await transactionService.getSummary({ userId, category, from, to });
  res.status(200).json({ success: true, data: summary });
});

const getSavingTips = catchAsync(async (req, res) => {
  const userId = req.user?.sub || req.query.userId;
  const transactions = await transactionService.getAllTransactions({ userId });
  const tips = generateSavingTips(transactions);
  res.status(200).json({ success: true, data: { tips } });
});

module.exports = {
  addTransaction,
  getAllTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction,
  getSummary,
  getSavingTips,
};
