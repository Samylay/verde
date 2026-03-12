const express = require('express');
const { db } = require('../config/database');
const { authenticate, requireOrg, authorize } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

router.use(authenticate, requireOrg);

const SUPPORTED_PROVIDERS = {
  xero: {
    name: 'Xero',
    category: 'accounting',
    description: 'Import financial data to estimate Scope 3 spend-based emissions',
    fields: ['client_id', 'client_secret'],
  },
  quickbooks: {
    name: 'QuickBooks',
    category: 'accounting',
    description: 'Import expense categories for spend-based emission calculations',
    fields: ['client_id', 'client_secret'],
  },
  shopify: {
    name: 'Shopify',
    category: 'ecommerce',
    description: 'Import shipping and product data for logistics emissions',
    fields: ['store_url', 'api_key'],
  },
  stripe: {
    name: 'Stripe',
    category: 'payments',
    description: 'Categorize spend for procurement-based Scope 3 estimates',
    fields: ['api_key'],
  },
  utility_api: {
    name: 'Utility API',
    category: 'energy',
    description: 'Auto-import electricity and gas usage for Scope 1 & 2',
    fields: ['api_token', 'meter_id'],
  },
};

// GET /api/integrations/available
router.get('/available', (req, res) => {
  res.json({ providers: SUPPORTED_PROVIDERS });
});

// GET /api/integrations
router.get('/', async (req, res, next) => {
  try {
    const integrations = await db('integrations')
      .where({ organization_id: req.user.organizationId })
      .select('id', 'provider', 'status', 'last_sync_at', 'last_sync_status', 'created_at');
    res.json({ integrations });
  } catch (err) {
    next(err);
  }
});

// POST /api/integrations
router.post('/', authorize('owner', 'admin'), async (req, res, next) => {
  try {
    const { provider, config: providerConfig } = req.body;

    if (!SUPPORTED_PROVIDERS[provider]) {
      throw new AppError(`Unsupported provider: ${provider}`, 400);
    }

    const [integration] = await db('integrations')
      .insert({
        organization_id: req.user.organizationId,
        provider,
        status: 'pending',
        config: providerConfig || {},
      })
      .returning('*');

    res.status(201).json(integration);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/integrations/:id
router.delete('/:id', authorize('owner', 'admin'), async (req, res, next) => {
  try {
    const deleted = await db('integrations')
      .where({ id: req.params.id, organization_id: req.user.organizationId })
      .delete();
    if (!deleted) throw new AppError('Integration not found', 404);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
