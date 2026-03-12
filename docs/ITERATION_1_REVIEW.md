# Iteration 1 Critical Review

## What We Built
Full-stack SaaS with backend API (Express/Postgres), React frontend, emission tracking, reports, goals, benchmarks, integrations, and multi-tenant auth.

## Critical Gaps Identified

### 1. MISSING: The "Brand Story" Differentiator — Our Supposed Moat
The product spec claims Verde's unique angle is turning sustainability into a *marketing asset*, but **Iteration 1 has zero features for this**. No embeddable badges, no public report pages, no shareable sustainability scores. Without this, we're just a cheaper, thinner version of Plan A.

**Verdict: CRITICAL — must add in Iteration 2.**

### 2. MISSING: Guided Onboarding Wizard
We claim "5 minutes to first data entry" but the emissions page requires users to know category UUIDs and emission factors. This is an expert-mode interface masquerading as a consumer product. A brand founder doesn't know what "Scope 3 Category 6 — Business Travel" means.

**Verdict: CRITICAL — need a conversational/wizard-style data entry flow.**

### 3. WEAK: Emission Factor UX
Users must manually enter emission factors. The whole point of a SaaS over a spreadsheet is that we *know* the factors. The emission_categories seed has default factors but the frontend doesn't auto-populate them.

**Verdict: HIGH — emission category picker should auto-fill factors.**

### 4. MISSING: Data Validation and Reasonableness Checks
No guard rails against clearly wrong data. A user could enter 1 million kWh for a 10-person office and we'd accept it without warning. Enterprise tools do "reasonableness checks" — we should too, even at a basic level.

**Verdict: MEDIUM — add simple plausibility warnings.**

### 5. MISSING: Export and Sharing
Reports exist in the database but can't actually be exported to PDF or shared. The report generator service exists server-side but isn't connected to any endpoint that produces a downloadable output.

**Verdict: HIGH — need report export endpoint and public share links.**

### 6. WEAK: The Pricing Page Makes Claims We Can't Back
"Smart Integrations — connect Xero, QuickBooks..." but these are just database stubs. No actual OAuth flows or data sync. That's fine for an MVP but the landing page shouldn't present them as working features.

**Verdict: MEDIUM — be honest about what's "coming soon" vs. available.**

### 7. MISSING: Onboarding / Empty States That Guide
The dashboard shows an empty chart when there's no data. It should guide the user to add their first emissions. Empty states are the #1 conversion killer in PLG.

**Verdict: HIGH — add first-run experience / onboarding prompts.**

### 8. MISSING: Sustainability Score / Simple Metric
Most small brand owners won't understand tCO2e. We need a simplified "Verde Score" (0-100) that abstracts away the complexity. This is what brands will put on their website, not raw numbers.

**Verdict: HIGH — this IS the brand differentiator.**

### 9. ARCHITECTURAL: No rate limiting on auth endpoints
Login and signup endpoints have no rate limiting. This is a security issue.

**Verdict: MEDIUM — add rate limiting middleware.**

### 10. MISSING: API documentation
No Swagger/OpenAPI spec. For the Pro tier that offers API access, this is essential.

**Verdict: MEDIUM — add OpenAPI spec.**

## Iteration 2 Plan
1. Add Verde Score (sustainability score 0-100)
2. Add Public Brand Profile page (shareable URL with score, commitments, key metrics)
3. Add Embeddable Badge system
4. Add guided emission entry wizard (conversational style)
5. Auto-populate emission factors from category selection
6. Add onboarding flow / first-run experience
7. Add report export endpoint
8. Add rate limiting
9. Fix landing page to distinguish available vs. coming-soon features
10. Add OpenAPI documentation
