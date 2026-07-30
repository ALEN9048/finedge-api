require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const requestLogger = require('./middleware/logger');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const userRoutes = require('./routes/userRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const summaryRoutes = require('./routes/summaryRoutes');

const app = express();

// ---- Core middleware ----
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Bonus: simple rate limiter (Advanced Middleware bonus feature)
const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
  max: Number(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.' },
});
app.use(limiter);

// ---- Health check ----
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ---- API routes ----
app.use('/', userRoutes);
app.use('/', transactionRoutes);
app.use('/', budgetRoutes);
app.use('/', summaryRoutes);

// ---- 404 + error handling (must be last) ----
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

// Only start listening when this file is run directly, so tests can
// import the `app` export and drive it with supertest instead.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`FinEdge API running on http://localhost:${PORT}`);
  });
}

module.exports = app;
