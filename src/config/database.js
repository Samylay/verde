const knex = require('knex');

const config = {
  development: {
    client: 'pg',
    connection: process.env.DATABASE_URL || {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'verde_dev',
      user: process.env.DB_USER || 'verde',
      password: process.env.DB_PASSWORD || 'verde_dev',
    },
    pool: { min: 2, max: 10 },
    migrations: { directory: './scripts/migrations' },
    seeds: { directory: './scripts/seeds' },
  },
  production: {
    client: 'pg',
    connection: {
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    },
    pool: { min: 2, max: 20 },
    migrations: { directory: './scripts/migrations' },
    seeds: { directory: './scripts/seeds' },
  },
};

const env = process.env.NODE_ENV || 'development';
const db = knex(config[env] || config.development);

module.exports = { db, config };
