const budgetService = require('../services/budgetService');
const catchAsync = require('../utils/catchAsync');

const setBudget = catchAsync(async (req, res) => {
  const userId = req.user?.sub || req.body.userId;
  const budget = await budgetService.setBudget({ ...req.body, userId });
  res.status(201).json({ success: true, data: budget });
});

const getBudgets = catchAsync(async (req, res) => {
  const userId = req.user?.sub || req.query.userId;
  const budgets = await budgetService.getBudgets({ userId });
  res.status(200).json({ success: true, data: budgets });
});

const updateBudget = catchAsync(async (req, res) => {
  const budget = await budgetService.updateBudget(req.params.id, req.body);
  res.status(200).json({ success: true, data: budget });
});

module.exports = { setBudget, getBudgets, updateBudget };
