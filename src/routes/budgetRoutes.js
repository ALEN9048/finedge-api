const express = require('express');
const budgetController = require('../controllers/budgetController');
const { validateBudget } = require('../middleware/validator');

const router = express.Router();

router.post('/budgets', validateBudget, budgetController.setBudget);
router.get('/budgets', budgetController.getBudgets);
router.patch('/budgets/:id', budgetController.updateBudget);

module.exports = router;
