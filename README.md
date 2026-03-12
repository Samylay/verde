# Verde — Sustainability Reporting for Brands That Care

Verde is a sustainability reporting and carbon management platform built for small-to-mid brands (1-500 employees). It makes it easy to measure, report, and reduce carbon emissions — and turn sustainability from a compliance burden into your brand's strongest story.

## Why Verde Exists

Enterprise sustainability tools (Watershed, Persefoni, Sphera) cost $50K-500K/year and require consultants. Spreadsheets are error-prone, non-auditable, and don't scale. **Verde fills the gap** — delivering 80% of enterprise functionality at 1% of the cost, with a self-serve experience designed for brand founders, not sustainability PhDs.

### What Makes Verde Different

- **Verde Score** — A 0-100 sustainability metric your brand can embed on its website, share on social media, and include in investor decks. Not just compliance — a marketing asset.
- **5-Minute Onboarding** — A conversational wizard that asks plain-English questions ("Do you have company vehicles?") instead of "Enter your Scope 1 Category 4 mobile combustion data."
- **Industry Benchmarks** — See exactly how your emissions compare to peers. Know your percentile ranking.
- **One-Click Reports** — Generate GRI, CSRD, and CDP-aligned PDF reports from your data automatically.
- **Public Brand Profiles** — Shareable sustainability pages that prove your commitment to customers and investors.

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                        Frontend (React)                       │
│  Vite + Tailwind CSS + Recharts + React Router               │
│  Pages: Landing, Dashboard, Emissions, Reports, Goals,       │
│         Benchmarks, Score, Onboarding, Public Profile         │
├──────────────────────────────────────────────────────────────┤
│                         API (Express)                         │
│  REST endpoints · JWT auth · Rate limiting · Helmet/CORS     │
│  Routes: auth, emissions, reports, goals, benchmarks,        │
│          score, categories, onboarding, export, integrations │
├──────────────────────────────────────────────────────────────┤
│                      Services Layer                           │
│  Emission Calculator · Report Generator · Verde Score        │
│  GHG Protocol methodology · GRI/CSRD frameworks              │
├──────────────────────────────────────────────────────────────┤
│                     Database (PostgreSQL)                      │
│  Multi-tenant (org-scoped) · Knex.js query builder           │
│  Tables: organizations, users, emission_entries,              │
│          emission_categories, goals, reports, action_plans,  │
│          audit_log, integrations                              │
└──────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Recharts, Lucide Icons |
| Backend | Node.js, Express, JWT, Joi validation |
| Database | PostgreSQL, Knex.js (query builder + migrations) |
| PDF Generation | pdf-lib |
| Security | Helmet, CORS, bcrypt, rate limiting |
| Testing | Jest, Supertest |
| Deployment | Docker, Docker Compose |

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Development Setup

```bash
# Clone the repository
git clone <repo-url>
cd verde

# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend && npm install && cd ..

# Set up environment
cp .env.example .env
# Edit .env with your database credentials

# Create the database
createdb verde_dev

# Run migrations
npm run db:migrate

# Seed emission categories
npm run db:seed

# Start development servers (API + Frontend)
npm run dev
```

The API runs on `http://localhost:3001` and the frontend on `http://localhost:5173`.

### Docker Setup

```bash
# Start everything (PostgreSQL + API + Frontend)
docker compose up -d

# Run migrations
docker compose exec api node scripts/migrate.js

# Seed data
docker compose exec api node scripts/seed.js
```

## Project Structure

```
verde/
├── src/
│   ├── api/             # Express route handlers
│   │   ├── auth.js         # Signup, login, session
│   │   ├── emissions.js    # CRUD + CSV import + aggregations
│   │   ├── reports.js      # Report management
│   │   ├── goals.js        # Reduction targets
│   │   ├── benchmarks.js   # Industry comparisons
│   │   ├── score.js        # Verde Score + public profile
│   │   ├── onboarding.js   # Guided wizard
│   │   ├── export.js       # CSV + PDF export
│   │   ├── categories.js   # Emission factor catalog
│   │   ├── integrations.js # Third-party connections
│   │   ├── dashboard.js    # Aggregated overview
│   │   └── organizations.js
│   ├── models/          # Data access layer
│   ├── services/        # Business logic
│   │   ├── emissionCalculator.js  # GHG calculation engine
│   │   ├── reportGenerator.js     # Report data + GRI sections
│   │   └── verdeScore.js          # Composite scoring algorithm
│   ├── middleware/       # Auth, error handling
│   ├── config/           # App + database config
│   ├── utils/            # Logger
│   └── server.js         # Express app entry point
├── frontend/
│   └── src/
│       ├── pages/        # React page components
│       ├── components/   # Shared UI components
│       ├── hooks/        # Custom React hooks
│       ├── utils/        # API client
│       └── styles/       # Tailwind + custom CSS
├── scripts/
│   ├── migrations/       # Database migrations
│   └── seeds/            # Emission category data
├── tests/
│   ├── unit/             # Unit tests
│   └── integration/      # API integration tests
├── docs/
│   ├── PRODUCT_SPEC.md              # Full product specification
│   ├── COMPETITIVE_ANALYSIS.md      # Market & competitor analysis
│   ├── VERDE_SCORE_METHODOLOGY.md   # Score algorithm documentation
│   ├── ITERATION_1_REVIEW.md        # Iteration 1 critical review
│   ├── ITERATION_2_REVIEW.md        # Iteration 2 critical review
│   └── openapi.yaml                 # API specification
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## API Reference

Full OpenAPI specification available at `docs/openapi.yaml`.

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create account + organization |
| POST | `/api/auth/login` | Authenticate |
| GET | `/api/dashboard` | Aggregated dashboard data |
| GET/POST | `/api/emissions` | List/create emission entries |
| POST | `/api/emissions/import` | CSV bulk import |
| GET | `/api/emissions/aggregate` | Scope/category aggregation |
| GET/POST | `/api/reports` | List/create reports |
| GET | `/api/export/report/:id/pdf` | Download report as PDF |
| GET | `/api/export/emissions` | Export emissions as CSV |
| GET/POST | `/api/goals` | Reduction targets |
| GET | `/api/goals/:id/progress` | Goal progress tracking |
| GET | `/api/benchmarks` | Industry comparison |
| GET | `/api/score` | Verde Score (authenticated) |
| GET | `/api/score/public/:slug` | Public brand profile |
| GET | `/api/score/badge` | Embeddable badge code |
| GET/POST | `/api/onboarding/wizard` | Guided data entry |
| GET | `/api/categories` | Emission factor catalog |

## Emission Calculation Methodology

Verde follows the **GHG Protocol Corporate Standard** for emission accounting:

- **Scope 1**: Direct emissions from owned/controlled sources (fuel combustion, fleet vehicles, refrigerants)
- **Scope 2**: Indirect emissions from purchased energy (electricity, heat, steam)
- **Scope 3**: All other indirect emissions in the value chain (business travel, commuting, procurement, logistics, waste)

Emission factors sourced from:
- EPA eGRID (US electricity grid)
- DEFRA GHG Conversion Factors (UK government)
- IEA Emission Factors (international energy)
- IPCC Assessment Reports (global warming potentials)
- EEIO models (spend-based estimation)

## Verde Score

The Verde Score (0-100) is a composite sustainability metric. See `docs/VERDE_SCORE_METHODOLOGY.md` for the full methodology.

**Components**: Data completeness (25%), Industry benchmark (30%), Reduction trajectory (25%), Goal commitment (10%), Data quality (10%)

## Pricing

| Plan | Price | Users | Entries | Key Features |
|------|-------|-------|---------|-------------|
| Free | $0/forever | 1 | 100 | Basic dashboard, 1 report |
| Starter | $49/mo | 5 | 1,000 | CSV import, unlimited reports |
| Growth | $149/mo | 15 | Unlimited | Integrations, benchmarks, GRI+CSRD |
| Pro | $349/mo | Unlimited | Unlimited | API access, audit trail, white-label |

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npx jest tests/unit/emissionCalculator.test.js
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

Proprietary. All rights reserved.
