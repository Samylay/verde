import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, parseBody, AppError } from '@/lib/api-utils';

const SUPPORTED_PROVIDERS = {
  xero: { name: 'Xero', category: 'accounting', description: 'Import financial data to estimate Scope 3 spend-based emissions', fields: ['client_id', 'client_secret'] },
  quickbooks: { name: 'QuickBooks', category: 'accounting', description: 'Import expense categories for spend-based emission calculations', fields: ['client_id', 'client_secret'] },
  shopify: { name: 'Shopify', category: 'ecommerce', description: 'Import shipping and product data for logistics emissions', fields: ['store_url', 'api_key'] },
  stripe: { name: 'Stripe', category: 'payments', description: 'Categorize spend for procurement-based Scope 3 estimates', fields: ['api_key'] },
  utility_api: { name: 'Utility API', category: 'energy', description: 'Auto-import electricity and gas usage for Scope 1 & 2', fields: ['api_token', 'meter_id'] },
};

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const integrations = await db('integrations')
    .where({ organization_id: auth.organizationId })
    .select('id', 'provider', 'status', 'last_sync_at', 'last_sync_status', 'created_at');
  return NextResponse.json({ integrations });
});

export const POST = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const { provider, config: providerConfig } = await parseBody(request);
  if (!SUPPORTED_PROVIDERS[provider]) throw new AppError(`Unsupported provider: ${provider}`, 400);
  const [integration] = await db('integrations')
    .insert({ organization_id: auth.organizationId, provider, status: 'pending', config: providerConfig || {} })
    .returning('*');
  return NextResponse.json(integration, { status: 201 });
});
