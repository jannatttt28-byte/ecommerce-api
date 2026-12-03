const request = require('supertest');
const { app, pool } = require('../src/app');

const testEmail = `test-${Date.now()}@example.com`;

beforeAll(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
});

afterAll(async () => {
  await pool.query('DELETE FROM users WHERE email = $1', [testEmail]);
  await pool.end();
});

test('POST /users creates a user in the database', async () => {
  const res = await request(app)
    .post('/users')
    .send({ name: 'Test User', email: testEmail, password: 'Pass1234' });

  expect(res.status).toBe(201);
  expect(res.body.email).toBe(testEmail);

  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [testEmail]);
  expect(rows).toHaveLength(1);
  expect(rows[0].name).toBe('Test User');
});
