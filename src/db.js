const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'app',
  user: process.env.DB_USER || 'app',
  password: process.env.DB_PASSWORD,
});

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS cake_orders (
      id SERIAL PRIMARY KEY,
      client TEXT NOT NULL,
      item TEXT NOT NULL,
      weight_g INTEGER NOT NULL CHECK (weight_g > 0),
      urgency TEXT NOT NULL,
      ready_hours INTEGER NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}

module.exports = { pool, init };
