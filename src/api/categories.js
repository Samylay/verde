const express = require('express');
const { db } = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/categories — List all emission categories (for the wizard)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { scope } = req.query;
    let query = db('emission_categories').orderBy('scope').orderBy('category_name');
    if (scope) query = query.where({ scope: parseInt(scope) });

    const categories = await query;

    // Group by scope for the guided wizard
    const grouped = { 1: [], 2: [], 3: [] };
    categories.forEach((cat) => {
      if (grouped[cat.scope]) {
        grouped[cat.scope].push(cat);
      }
    });

    res.json({ categories, grouped });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
