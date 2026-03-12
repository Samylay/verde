# Verde - Product Specification

## Vision

**Verde** is a sustainability reporting and carbon management platform purpose-built for small-to-mid brands (1-500 employees). We make it easy to measure, report, and reduce carbon emissions — turning regulatory compliance from a burden into a competitive brand asset.

## Problem Statement

### The Pain
Small and mid-market brands face mounting pressure to report on sustainability:
- **Regulatory**: CSRD (EU), SEC climate disclosure (US), SFDR (investors), supply chain due diligence laws
- **Commercial**: Retail buyers (Walmart, Target, Amazon) requiring supplier ESG data
- **Consumer**: 73% of Gen Z willing to pay more for sustainable brands (First Insight)
- **Investor**: ESG performance increasingly tied to valuation multiples

### The Gap
Enterprise tools (Watershed, Persefoni, Sphera) cost $50K-500K/year and require consultants. Spreadsheets and manual processes are error-prone, non-auditable, and don't scale. **There is no middle ground for brands with real intent but limited budgets and no in-house sustainability team.**

### Our Thesis
Sustainability reporting follows the same adoption curve as accounting software: starts manual, moves to spreadsheets, then to purpose-built SaaS. Just as QuickBooks democratized accounting for SMBs while SAP served enterprises, Verde democratizes carbon management for the brand tier below enterprise.

## Target Customer

### Primary: Small Brand Sustainability Owner
- **Company**: 20-200 employees, $5M-100M revenue
- **Industries**: DTC brands, food & beverage, fashion/apparel, hospitality, consumer goods
- **Buyer**: Operations lead, marketing director, or founder (rarely a dedicated sustainability hire)
- **Budget**: $500-5,000/year for sustainability tools
- **Motivation**: A mix of genuine environmental concern, customer/investor pressure, and regulatory anticipation

### Secondary: Mid-Market ESG Coordinator
- **Company**: 200-500 employees, $50M-500M revenue
- **Buyer**: Dedicated sustainability coordinator or ESG analyst
- **Needs**: More sophisticated reporting (CSRD, GRI), audit trails, multi-user access

## Core Product

### 1. Carbon Footprint Calculator
- **Scope 1**: Direct emissions (fuel, fleet, refrigerants)
- **Scope 2**: Purchased energy (electricity, heat)
- **Scope 3**: Value chain (travel, commuting, procurement, logistics, waste)
- Pre-loaded emission factors from EPA, DEFRA, IEA, IPCC
- Support for both activity-based and spend-based methodologies
- CSV bulk import for historical data

### 2. Dashboard & Analytics
- Total emissions overview with year-over-year comparison
- Scope breakdown (pie/donut chart)
- Monthly trend analysis (bar chart)
- Category-level drill-down
- Data quality indicators (measured vs. estimated)

### 3. Report Generator
- **Templates**: Annual sustainability report, quarterly update, investor deck
- **Frameworks**: GRI Standards, CSRD/ESRS, CDP questionnaire, custom
- Automated data population from emission entries
- Export to PDF with brand customization

### 4. Reduction Goals
- Science-Based Targets (SBTi) alignment
- Absolute and intensity-based target setting
- Baseline year configuration
- Progress tracking with on-track/off-track indicators
- Paris Agreement pathway visualization

### 5. Industry Benchmarks
- Compare emissions intensity against industry peers
- Percentile ranking (P25, median, P75)
- Identify improvement areas
- Data sourced from CDP, EPA, and public disclosures

### 6. Integrations
- **Accounting**: Xero, QuickBooks (Scope 3 spend-based estimation)
- **E-Commerce**: Shopify (shipping/logistics emissions)
- **Energy**: Utility API (automated Scope 2 data)
- **Payments**: Stripe (procurement categorization)

## Architecture

### Tech Stack
- **Backend**: Node.js + Express, PostgreSQL, Knex.js (query builder)
- **Frontend**: React 18 + Vite, Tailwind CSS, Recharts
- **Auth**: JWT-based, bcrypt password hashing
- **Multi-tenancy**: Organization-scoped, row-level security

### Data Model
- Organizations (tenants) → Users (RBAC: owner, admin, member, viewer)
- Emission Categories (GHG Protocol taxonomy) → Emission Entries
- Goals, Action Plans, Reports
- Audit log for compliance traceability
- Integration configs per organization

### API Design
RESTful, JSON:API conventions:
- `POST /api/auth/signup` — Create account + org
- `POST /api/auth/login` — Authenticate
- `GET /api/dashboard` — Aggregated dashboard data
- `CRUD /api/emissions` — Emission entries
- `POST /api/emissions/import` — CSV upload
- `GET /api/emissions/aggregate` — Scope/category aggregation
- `CRUD /api/reports` — Report management
- `CRUD /api/goals` — Reduction targets
- `GET /api/benchmarks` — Industry comparison

## Pricing Strategy

| Plan | Price | Target | Key Limits |
|------|-------|--------|------------|
| Free | $0/forever | Exploration | 100 entries, 1 user, basic dashboard |
| Starter | $49/mo | Small brands starting out | 1,000 entries, 5 users, CSV import |
| Growth | $149/mo | Growing brands | Unlimited entries, 15 users, integrations, benchmarks |
| Pro | $349/mo | Mid-market | Unlimited everything, API, audit trail, white-label |

**Rationale**: Priced at 1/100th of enterprise tools. Free tier as PLG acquisition. 14-day trial on paid tiers. Annual discount (20%).

## Success Metrics

- **Activation**: User creates first emission entry within 24 hours of signup
- **Engagement**: 3+ data entries per week in first month
- **Conversion**: Free → Starter within 30 days (target: 8%)
- **Retention**: Monthly churn < 5% for paid tiers
- **NPS**: > 40

## Competitive Positioning

| Feature | Verde | Watershed | Persefoni | Plan A | Spreadsheets |
|---------|-------|-----------|-----------|--------|-------------|
| Price | $0-349/mo | $50K+/yr | Custom | $500+/mo | Free |
| Target | SMB brands | Enterprise | Enterprise | Mid-market | Anyone |
| Setup time | 5 minutes | Weeks | Weeks | Days | Hours |
| Scope 3 | Yes (simplified) | Yes (deep) | Yes (deep) | Yes | Manual |
| Reports | GRI, CSRD, CDP | All frameworks | All | GRI, CDP | Manual |
| Integrations | 5 (focused) | 100+ | Many | 20+ | None |
| Self-serve | Yes | No | No | Partially | Yes |
| Brand angle | Yes (marketing) | No | No | Partially | No |

## Moat / Defensibility

1. **Data network effects**: More brands on platform → better benchmarks → more useful → more brands
2. **Switching cost**: Historical emission data is sticky; migrating years of entries is painful
3. **Framework templates**: Continuously updated for regulatory changes (CSRD timelines, SEC rules)
4. **Integration depth**: Auto-calculation from financial data creates lock-in
5. **Brand positioning**: Not "compliance tool" but "sustainability story platform" — emotional moat
