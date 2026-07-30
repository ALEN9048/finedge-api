# FinEdge – Personal Finance & Expense Tracker API

A RESTful API backend for a personal finance tracker, built with **Node.js** and
**Express**, using a modular MVC architecture, JSON-file persistence, async/await
throughout, and a small set of automation/analytics features.

## Features

- **MVC architecture**: routes → controllers → services → models, with shared
  middleware and utils.
- **Core entities**: User, Transaction (income/expense), Budget (monthly goal +
  savings target).
- **Async file persistence** using `fs/promises` (`src/data/*.json`) — no
  external database required. MongoDB could be swapped in later by replacing
  `src/utils/fileStore.js` with a Mongoose-backed equivalent behind the same
  service interface.
- **Middleware**: request logger, global error handler, input validators,
  mock JWT session auth, CORS, and a rate limiter.
- **Custom error classes** (`AppError`, `NotFoundError`, `ValidationError`,
  `UnauthorizedError`, `ConflictError`) for consistent, predictable error
  responses.
- **Analytics & Reporting**: `/summary` endpoint with total income, total
  expense, balance, and monthly trends; filter transactions by category or
  date range.
- **AI/Automation (keyword-based)**: auto-categorizes a transaction from its
  description when no category is supplied, and generates simple saving tips
  based on category spend distribution (`GET /transactions/tips`).
- **In-memory TTL cache**: `/summary` results are cached for a configurable
  TTL (`CACHE_TTL_MS`) and invalidated automatically whenever a transaction is
  added, updated, or deleted.
- **Tests**: Jest + Supertest covering the core endpoints (health check,
  users, transactions, summary, budgets, 404 handling).

## Project Structure

```
src/
├── app.js                     # Express app setup & route wiring
├── routes/
│   ├── userRoutes.js
│   ├── transactionRoutes.js
│   ├── budgetRoutes.js
│   └── summaryRoutes.js
├── controllers/
│   ├── userController.js
│   ├── transactionController.js
│   └── budgetController.js
├── services/
│   ├── userService.js
│   ├── transactionService.js
│   └── budgetService.js
├── models/
│   ├── userModel.js
│   ├── transactionModel.js
│   └── budgetModel.js
├── middleware/
│   ├── errorHandler.js
│   ├── logger.js
│   ├── validator.js
│   └── auth.js
├── utils/
│   ├── analytics.js
│   ├── aiHelper.js
│   ├── cache.js
│   ├── errors.js
│   ├── fileStore.js
│   └── catchAsync.js
└── data/
    ├── users.json
    ├── transactions.json
    └── budgets.json
tests/
└── api.test.js
```

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev      # nodemon, auto-restart on changes
# or
npm start
```

The server starts on `http://localhost:3000` by default (configurable via
`.env`).

### Environment Variables (`.env`)

| Variable                | Description                              | Default                |
|--------------------------|-------------------------------------------|-------------------------|
| `PORT`                  | Port the server listens on                | `3000`                  |
| `JWT_SECRET`            | Secret used to sign session tokens         | `dev_secret_change_me`  |
| `JWT_EXPIRES_IN`        | Token lifetime                             | `1d`                    |
| `CACHE_TTL_MS`          | TTL for the `/summary` cache in ms         | `60000`                 |
| `RATE_LIMIT_WINDOW_MS`  | Rate limiter window in ms                  | `900000` (15 min)       |
| `RATE_LIMIT_MAX`        | Max requests per window per IP             | `100`                   |

## API Reference

### Health
| Method | Route | Description |
|---|---|---|
| GET | `/health` | Verify the server is running |

### Users
| Method | Route | Description |
|---|---|---|
| POST | `/users` | Register a new user |
| POST | `/users/login` | Log in and receive a JWT |
| GET | `/users/me` | Get the logged-in user's profile (requires `Authorization: Bearer <token>`) |
| GET | `/users` | List all users |

### Transactions
| Method | Route | Description |
|---|---|---|
| POST | `/transactions` | Add an income/expense transaction |
| GET | `/transactions` | Fetch all transactions (supports `?category=`, `?from=`, `?to=`) |
| GET | `/transactions/:id` | View a single transaction |
| PATCH | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |
| GET | `/transactions/tips` | Get AI/automation-style saving tips |

### Budgets
| Method | Route | Description |
|---|---|---|
| POST | `/budgets` | Set a monthly budget goal + savings target |
| GET | `/budgets` | List budgets |
| PATCH | `/budgets/:id` | Update a budget |

### Summary
| Method | Route | Description |
|---|---|---|
| GET | `/summary` | Income/expense totals, balance, and monthly trends (cached) |

## Sample Requests

**Register a user**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha Rao","email":"asha@example.com","password":"secret123"}'
```

**Add a transaction (category auto-detected from description)**
```bash
curl -X POST http://localhost:3000/transactions \
  -H "Content-Type: application/json" \
  -d '{"type":"expense","amount":450,"description":"Dinner at a restaurant","date":"2026-07-05"}'
```

**Get summary**
```bash
curl http://localhost:3000/summary
```

## Testing

```bash
npm test
```

Runs the Jest + Supertest suite against the Express app in-process (no server
needs to be started manually). The test file resets the JSON data files
before running so results are repeatable.

## Notes & Design Decisions

- Authentication is a **mock JWT session** intended for learning purposes:
  passwords are hashed with bcrypt and a signed JWT is issued on
  register/login, but routes other than `/users/me` don't currently enforce
  `requireAuth` so the API is easy to exercise end-to-end without a full auth
  flow. Add the `requireAuth` middleware to any route in `src/routes/` to lock
  it down further.
- Data persistence uses flat JSON files under `src/data/` via
  `src/utils/fileStore.js`, chosen for simplicity and zero external
  dependencies. The service layer is the only place that talks to
  `fileStore`, so swapping in MongoDB later only requires changing the
  services, not the controllers or routes.
- The in-memory cache (`src/utils/cache.js`) is intentionally simple — a
  `Map` with per-key expiry — and lives only within a single Node process,
  which is fine for this project's scope.
  ## Submission
Submitted as part of the FinEdge assignment.
