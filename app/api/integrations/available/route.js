import { NextResponse } from 'next/server';

const SUPPORTED_PROVIDERS = {
  xero: { name: 'Xero', category: 'accounting', description: 'Import financial data to estimate Scope 3 spend-based emissions', fields: ['client_id', 'client_secret'] },
  quickbooks: { name: 'QuickBooks', category: 'accounting', description: 'Import expense categories for spend-based emission calculations', fields: ['client_id', 'client_secret'] },
  shopify: { name: 'Shopify', category: 'ecommerce', description: 'Import shipping and product data for logistics emissions', fields: ['store_url', 'api_key'] },
  stripe: { name: 'Stripe', category: 'payments', description: 'Categorize spend for procurement-based Scope 3 estimates', fields: ['api_key'] },
  utility_api: { name: 'Utility API', category: 'energy', description: 'Auto-import electricity and gas usage for Scope 1 & 2', fields: ['api_token', 'meter_id'] },
};

export async function GET() {
  return NextResponse.json({ providers: SUPPORTED_PROVIDERS });
}
