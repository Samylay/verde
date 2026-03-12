/**
 * Database seeder
 * Usage: node scripts/seed.js
 */
require('dotenv').config();
const { db } = require('../src/config/database');
const categorySeed = require('./seeds/001_emission_categories');

async function run() {
  console.log('Seeding database...');
  try {
    await categorySeed.seed(db);
    console.log('Seeding complete. Emission categories loaded.');
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
  await db.destroy();
}

run();
