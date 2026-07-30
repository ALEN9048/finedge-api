const fs = require('fs/promises');
const path = require('path');
const request = require('supertest');

const DATA_DIR = path.join(__dirname, '..', 'src', 'data');

// Reset the JSON "database" before each test file run so tests are
// deterministic and don't depend on leftover state from earlier runs.
beforeAll(async () => {
  await fs.writeFile(path.join(DATA_DIR, 'users.json'), '[]');
  await fs.writeFile(path.join(DATA_DIR, 'transactions.json'), '[]');
  await fs.writeFile(path.join(DATA_DIR, 'budgets.json'), '[]');
});

const app = require('../src/app');

describe('Health check', () => {
  it('GET /health returns 200 and status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('User endpoints', () => {
  it('POST /users registers a new user', async () => {
    const res = await request(app).post('/users').send({
      name: 'Asha Rao',
      email: 'asha@example.com',
      password: 'secret123',
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('asha@example.com');
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('POST /users rejects duplicate email', async () => {
    const res = await request(app).post('/users').send({
      name: 'Asha Rao 2',
      email: 'asha@example.com',
      password: 'secret123',
    });
    expect(res.status).toBe(409);
  });

  it('POST /users rejects invalid payload', async () => {
    const res = await request(app).post('/users').send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
  });
});

describe('Transaction endpoints', () => {
  let transactionId;

  it('POST /transactions creates an income transaction', async () => {
    const res = await request(app).post('/transactions').send({
      type: 'income',
      amount: 50000,
      category: 'Salary',
      date: '2026-07-01',
      description: 'July salary',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.type).toBe('income');
    transactionId = res.body.data.id;
  });

  it('POST /transactions auto-categorizes when category omitted', async () => {
    const res = await request(app).post('/transactions').send({
      type: 'expense',
      amount: 450,
      date: '2026-07-05',
      description: 'Dinner at a restaurant',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.category).toBe('Food');
  });

  it('POST /transactions rejects invalid data', async () => {
    const res = await request(app).post('/transactions').send({ type: 'invalid', amount: -5 });
    expect(res.status).toBe(400);
  });

  it('GET /transactions lists transactions', async () => {
    const res = await request(app).get('/transactions');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.count).toBeGreaterThanOrEqual(2);
  });

  it('GET /transactions/:id fetches a single transaction', async () => {
    const res = await request(app).get(`/transactions/${transactionId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(transactionId);
  });

  it('GET /transactions/:id returns 404 for unknown id', async () => {
    const res = await request(app).get('/transactions/does-not-exist');
    expect(res.status).toBe(404);
  });

  it('PATCH /transactions/:id updates a transaction', async () => {
    const res = await request(app)
      .patch(`/transactions/${transactionId}`)
      .send({ amount: 52000 });
    expect(res.status).toBe(200);
    expect(res.body.data.amount).toBe(52000);
  });

  it('DELETE /transactions/:id removes a transaction', async () => {
    const res = await request(app).delete(`/transactions/${transactionId}`);
    expect(res.status).toBe(200);

    const followUp = await request(app).get(`/transactions/${transactionId}`);
    expect(followUp.status).toBe(404);
  });
});

describe('Summary endpoint', () => {
  it('GET /summary returns aggregated totals', async () => {
    const res = await request(app).get('/summary');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('totalIncome');
    expect(res.body.data).toHaveProperty('totalExpense');
    expect(res.body.data).toHaveProperty('balance');
    expect(res.body.data).toHaveProperty('monthlyTrends');
  });

//   it('GET /summary serves a cached result on the second call', async () => {
//     const first = await request(app).get('/summary');
//     const second = await request(app).get('/summary');
//     expect(first.body.data.fromCache).toBe(false);
//     expect(second.body.data.fromCache).toBe(true);
//   });
it('GET /summary serves a cached result on the second call', async () => {
  const first = await request(app).get('/summary?category=CacheTestOnly');
  const second = await request(app).get('/summary?category=CacheTestOnly');
  expect(first.body.data.fromCache).toBe(false);
  expect(second.body.data.fromCache).toBe(true);
});
 });


describe('Budget endpoints', () => {
  it('POST /budgets creates a monthly budget', async () => {
    const res = await request(app).post('/budgets').send({
      month: '2026-07',
      monthlyGoal: 20000,
      savingsTarget: 5000,
      userId: 'demo-user',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.month).toBe('2026-07');
  });

  it('POST /budgets rejects a duplicate month for the same user', async () => {
    const res = await request(app).post('/budgets').send({
      month: '2026-07',
      monthlyGoal: 25000,
      userId: 'demo-user',
    });
    expect(res.status).toBe(409);
  });

  it('GET /budgets lists budgets', async () => {
    const res = await request(app).get('/budgets?userId=demo-user');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });
});

describe('Unknown route', () => {
  it('returns 404 for a route that does not exist', async () => {
    const res = await request(app).get('/does-not-exist');
    expect(res.status).toBe(404);
  });
});
