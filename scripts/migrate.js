/**
 * Database migration runner
 * Usage: node scripts/migrate.js
 */
require('dotenv').config();
const { db } = require('../src/config/database');
const migration = require('./migrations/001_initial_schema');

async function run() {
  console.log('Running migrations...');
  try {
    await migration.up(db);
    console.log('Migrations complete.');
  } catch (err) {
    if (err.message && err.message.includes('already exists')) {
      console.log('Tables already exist, skipping.');
    } else {
      console.error('Migration failed:', err.message);
      process.exit(1);
    }
  }
  await db.destroy();
}

run();
