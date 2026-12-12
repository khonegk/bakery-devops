const request = require('supertest');
const app = require('../../src/app');
const { pool, init } = require('../../src/db');

beforeAll(async () => {
  await init();
  await pool.query('TRUNCATE cake_orders RESTART IDENTITY');
});

afterAll(async () => {
  await pool.end();
});

test('GET /health сообщает, что база доступна', async () => {
  const res = await request(app).get('/health');

  expect(res.status).toBe(200);
  expect(res.body.db).toBe('up');
});

test('POST создаёт заказ и вычисляет ready_hours', async () => {
  const res = await request(app)
    .post('/api/cake-orders')
    .send({
      client: 'Мамедова Саида',
      item: 'Торт Наполеон',
      weight_g: 1500,
      urgency: 'urgent',
    });

  expect(res.status).toBe(201);
  expect(res.body.ready_hours).toBe(12);
});

test('GET возвращает созданный заказ', async () => {
  const res = await request(app).get('/api/cake-orders');

  expect(res.status).toBe(200);
  expect(res.body).toHaveLength(1);
});

test('POST принимает express и возвращает ready_hours 4', async () => {
  const res = await request(app)
    .post('/api/cake-orders')
    .send({
      client: 'Хабиб',
      item: 'Эклеры',
      weight_g: 800,
      urgency: 'express',
    });

  expect(res.status).toBe(201);
  expect(res.body.ready_hours).toBe(4);
});

test('POST с пустыми данными возвращает 400', async () => {
  const res = await request(app)
    .post('/api/cake-orders')
    .send({});

  expect(res.status).toBe(400);
});

test('/metrics отдаёт счётчик запросов', async () => {
  const res = await request(app).get('/metrics');

  expect(res.text).toContain('http_requests_total');
});
