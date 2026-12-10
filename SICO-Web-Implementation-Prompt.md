# Copilot — SICO-Web implementation assignment

You are the sole implementing engineer for SICO Technologies' public website. Read `SICO-Web-Specification.md` in full before making changes. It is the authoritative approved design/content/architecture baseline. Cornelius Simon is final acceptance owner. Implement, validate and prepare for launch; do not reopen approved decisions or generate a backlog of additional stories. Simplicity is mandatory.

## Execution rules
- Work in private GitHub repository `SICO-Web`, `master` only. No worktrees, integration branches, QA or preview environments, separate CI/CD pipeline or multiple engineer assignments. Inspect existing repo before initializing; never overwrite unrelated work. If repo or credentials unavailable, continue local work where feasible and report the exact blocker.
- Astro static + TypeScript + native CSS; Cloudflare Pages Functions for the contact endpoint. Shared components/tokens and one service data source reused by homepage, Services and grouped inquiry select. Use minimal dependencies, no Vue/React, database, CRM, analytics or Google Sheets.
- Preserve exact approved copy, ordering, branding and navigation. No invented claims, logo substitutes presented as official, public phone number, Labs exposure, technology badges, or founder profiles. Treat proposed supporting copy and unspecified visual measurements as proposals/defaults and report them.
- Validate each milestone locally before moving on. Do not ask for approval on ordinary implementation choices. Raise actual blockers or material deviations only. Production auto-deploy means do not push incomplete work to a connected master; stage deployment connection until local validation and owner acceptance, or coordinate if already connected. No destructive DNS actions or mail record changes. Never commit or print secrets.

## Milestones
### M1 — Foundation
Inspect/create private repo with authorization; scaffold Astro/TypeScript, CSS tokens, Poppins, reusable header/footer, hero, CTA, cards, icons, dividers and responsive containers. Use owner-provided official artwork. Local run and build. Establish sitemap/route skeleton without publishing placeholder pages.

### M2 — Core pages
Implement Home, Services and About using every approved statement and all 14 services. Implement sticky header and Services anchor navigation; responsive sQ4 diagram with accessible text; all layouts and CTA behaviors. Hide Labs fully at launch. Review against spec at desktop and mobile sizes; preserve brand contrast/accessibility.

### M3 — Contact and legal
Implement the six-field form, grouped selector, accessible status, server validation, Turnstile server verification and Resend delivery. No auto-reply, persistent application storage or public phone. Validate failure and retry behavior; mock external delivery locally when credentials unavailable. Draft minimal privacy and terms for owner review, based on actual practices; use current entity designation only if verified. Do not claim legal compliance. Use noindex on legal pages.

### M4 — Validation and SEO
Implement titles/descriptions, canonical, sitemap, robots, Organization/service structured data, social metadata, favicon and www redirect configuration. Validate all routes, links, section anchors, responsive layout, keyboard controls, contrast, reduced motion, form required/invalid/optional fields, allowed service values, spam rejection, email payload and failure state. Run clean dependency install as appropriate, type checks and production build. Add only focused tests that meaningfully protect contact behavior and regressions; no elaborate test framework if unnecessary. Report evidence, remaining defects and design assumptions. Present local preview for owner review, not a QA deployment.

### M5 — Production
After owner accepts website/legal copy and authorizes deployment, configure Cloudflare Pages production branch master, build output dist (verify current Astro configuration), no preview deployments, custom domain and HTTPS, secrets and Turnstile allowed hostname. Preserve Microsoft 365 and Resend DNS records; do not replace DNS zone blindly. Push validated master and confirm actual successful deployment. Verify canonical root/www redirect, all six routes, assets, sitemap/robots, no Labs, and send one clearly labeled test inquiry through production to verify actual receipt at info@sicotechnologies.com, Reply-To and on-screen confirmation. Configure/submit search console and Bing sitemap where access permits; report any owner actions. Never report success without evidence.

## Acceptance report
Report milestone completion, commit hash, local validation commands/results, screenshots or local preview evidence, production URL/deployment evidence if authorized, mail delivery result, deviations/defaults, and outstanding blockers. Keep report short and actionable. Do not claim unperformed actions. No deployment before owner final acceptance. Start M1 now, proceed through M4 without unnecessary approval rounds, then present the release candidate and exact M5 prerequisites.
