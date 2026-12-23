# UAE EWRA Practitioner Tool

A browser-based MVP for documenting Enterprise-Wide Risk Assessments (EWRA) for UAE businesses subject to applicable AML/CFT/CPF requirements.

## Features
- Engagement and business profile
- Six core risk dimensions plus business-specific risks
- Inherent risk calculation (likelihood x impact)
- Separate control design and operating effectiveness scores
- Illustrative residual-risk calculation and override rationale
- Risk register and remediation tracker
- JSON export and browser-local draft persistence

## Run
Open `index.html` in a modern browser. No build step is required.

## Important
This tool is an assessment aid, not legal advice and not a substitute for applicable UAE legislation, supervisory rulebooks, national/sectoral risk assessments or professional judgement. The numeric thresholds and residual-risk formula are illustrative, not universally prescribed by UAE regulators. Tailor and approve the methodology for each entity. Verify all current legal provisions and effective dates using official sources.

The MVP does not perform customer identity verification, sanctions screening, transaction monitoring or STR/SAR submission. Do not enter unnecessary personal data, confidential customer records or STR/SAR details. Data is stored in the current browser profile using localStorage; this is not a compliant records-management system.

## Deployment
Suitable for static hosting such as GitHub Pages or Vercel. Enable GitHub Pages for the `main` branch and repository root.

## Suggested next stages
Authentication and tenant isolation; secure database and evidence storage; sector-specific risk libraries; approval/version workflow; report generation; security and accessibility testing.