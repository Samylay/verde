# Iteration 2 Critical Review

## What We Added
- **Verde Score** (0-100 composite sustainability metric) — the key differentiator
- **Public Brand Profile** (shareable page at /brand/:slug)
- **Embeddable Badge** (HTML + Markdown code for websites/READMEs)
- **Onboarding Wizard** (guided, conversational data entry for non-experts)
- **Emission Categories API** (auto-populates factors)
- **Rate limiting** on auth + API endpoints
- **OpenAPI specification** (docs/openapi.yaml)

## Stress-Test: Does This Actually Beat the Market?

### vs. Plan A (closest competitor)
**Plan A's weakness**: Complex onboarding, no brand storytelling angle.
**Our strength now**: The Verde Score + public profile is genuinely unique. Plan A has nothing like this. But...
- **Problem**: Our Score methodology is a black box to the user. If a brand puts "Score: 67" on their website, a skeptical journalist or buyer will ask "what does that mean?" We need **methodology transparency** — a published scoring methodology document.
- **Problem**: The Score weighting is somewhat arbitrary. Why is benchmark 30% but trajectory 25%? We need to justify this or make it configurable.

### vs. Normative (free tier competitor)
**Normative's strength**: Connects to accounting software and auto-calculates from real financial data.
**Our answer**: We have integration stubs but no actual sync logic. The onboarding wizard is a good stopgap but...
- **Problem**: The wizard creates 12 identical monthly entries. Real emissions fluctuate seasonally (Q4 shipping spike, winter heating, etc.). This makes our data look fake/synthetic. We should add variance or at least note that these are flat estimates.

### vs. Spreadsheets (the real competitor)
**What we now beat**: Pre-loaded emission factors, guided entry, automatic reporting, benchmarks.
**What we still lose on**: Flexibility. A power user can model anything in a spreadsheet. Our fixed categories may not cover niche scenarios (e.g., a brewery's fermentation emissions).
- **Solution**: Allow custom emission categories (not just pre-seeded ones).

### Positioning Stress Test
**Claim: "5 minutes to first data entry"**
- With the wizard, this is now credible. The wizard can be completed in ~3 minutes with rough estimates.
- **Verified**: PASS

**Claim: "Turn sustainability into a brand asset"**
- The Verde Score, public profile, and embeddable badge make this real now.
- **BUT**: We're missing the social media angle. Brands want to post their score on Instagram/LinkedIn. We need social sharing graphics/OG images.
- **Partially verified**: PASS with gaps

**Claim: "Compliance-ready reports"**
- We generate GRI disclosure sections but don't have a full report builder with PDF export.
- **Verified**: PARTIAL — need proper PDF generation

## Remaining Critical Issues for Iteration 3

### 1. MISSING: PDF Report Export
Reports are database objects but there's no way to actually download a formatted PDF. This is table-stakes for any compliance tool. Need to use pdf-lib to generate real reports.

### 2. MISSING: Methodology Documentation
The Verde Score needs a published methodology document. This is critical for credibility. Without it, the score is just a vanity metric.

### 3. WEAK: README and Setup Documentation
No README.md. No setup guide. No architecture diagram. A developer (or investor doing due diligence) can't understand the project.

### 4. MISSING: Custom Emission Categories
Only pre-seeded categories. Need ability for users to create custom ones.

### 5. MISSING: Docker/Deployment Configuration
No Dockerfile, no docker-compose, no deployment docs. Production readiness requires this.

### 6. WEAK: Test Coverage
Only 2 unit test files. Need integration tests for API endpoints.

### 7. MISSING: Data Export
Users should be able to export their emission data as CSV (data portability).

## Iteration 3 Plan
1. Add PDF report generation endpoint
2. Write Verde Score methodology document
3. Write comprehensive README with architecture, setup, and deployment
4. Add Docker configuration
5. Add custom emission category support
6. Add data export (CSV) endpoint
7. Expand test coverage with API integration tests
8. Add social sharing OG image generation for Score
9. Polish landing page — honest "coming soon" labels
10. Final documentation pass
