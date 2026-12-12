const express = require('express');
const { pool } = require('./db');
const { calcReadyHours, validate } = require('./rules');
const { log } = require('./log');
const m = require('./metrics');

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  const end = m.httpDuration.startTimer();

  res.on('finish', () => {
    const labels = {
      method: req.method,
      route: req.route ? req.route.path : 'unknown',
      status: res.statusCode,
    };

    m.httpRequests.inc(labels);
    end(labels);
  });

  next();
});

app.get('/', (req, res) => {
  res.type('text/plain').send('Каспийский каравай — DevOps Final Project');
});

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'up' });
  } catch {
    res.status(503).json({ status: 'error', db: 'down' });
  }
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', m.register.contentType);
  res.end(await m.register.metrics());
});

app.get('/api/cake-orders', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM cake_orders ORDER BY id'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

app.get('/api/cake-orders/:id', async (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'id должен быть числом' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT * FROM cake_orders WHERE id=$1',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'запись не найдена' });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

app.post('/api/cake-orders', async (req, res, next) => {
  const body = req.body || {};
  const errors = validate(body);

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const readyHours = calcReadyHours(body.urgency);

  try {
    const { rows } = await pool.query(
      `INSERT INTO cake_orders
        (client, item, weight_g, urgency, ready_hours)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        body.client.trim(),
        body.item.trim(),
        body.weight_g,
        body.urgency,
        readyHours,
      ]
    );

    m.created.inc({ urgency: body.urgency });
    log('info', 'Запись создана', {
      id: rows[0].id,
      urgency: body.urgency,
    });
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/cake-orders/:id', async (req, res, next) => {
  const id = Number(req.params.id);

  try {
    const result = await pool.query(
      'DELETE FROM cake_orders WHERE id=$1',
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'запись не найдена' });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  log('error', err.message);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).json({ error: 'внутренняя ошибка сервера' });
});

module.exports = app;
