const express = require('express');
const transactionController = require('../controllers/transactionController');

const router = express.Router();

// GET /summary?category=Food&from=2026-01-01&to=2026-01-31
router.get('/summary', transactionController.getSummary);

module.exports = router;
