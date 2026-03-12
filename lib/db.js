import knex from 'knex';

let _db;

export function getDb() {
  if (!_db) {
    _db = knex({
      client: 'pg',
      connection: process.env.DATABASE_URL || {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'verde_dev',
        user: process.env.DB_USER || 'verde',
        password: process.env.DB_PASSWORD || 'verde_dev',
      },
      pool: { min: 0, max: 10 },
    });
  }
  return _db;
}

export const db = getDb();
