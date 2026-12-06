# Klarlabs positioning and portfolio strategy

**Status:** Working strategy, December 2026.

## Intent

Klarlabs is an independent software studio from Munich. Our enduring studio signature is **We build tools that make complex things clear.** Our near-term developer-product thesis is dependable infrastructure for AI-assisted software development: help teams maintain direction, verify changes, secure applications, and understand AI spending.

The objective is to turn a technically mature portfolio into a discoverable, independently useful set of products with credible evidence of customer value. We are not building a monolithic suite.

## Strategic choices

- Lead with developer outcomes rather than a catalogue of technology.
- Complement, rather than replace, existing product brands and destinations.
- Keep the tools independently adoptable, composable, and explicit about their boundaries.
- Commercialize selectively; distinguish production, open-source foundations, and research.
- Prefer demonstrated outcomes, reproducibility and privacy over unsupported superiority claims.
- Protect focus: new commercial commitments require evidence of unmet demand, not merely engineering interest.

## Brand architecture

| Brand | Role |
|---|---|
| Klarlabs | Umbrella studio, shared discovery and credibility |
| Developer tools | Products for engineering teams and AI-assisted development |
| Open source | Libraries and infrastructure that can be adopted independently |
| Studio ventures | Distinct audiences and acquisition paths (Pet Medical, KraftSport Coach, Armada) |
| Labs | Clearly marked experiments and research, not promises of production readiness |

The developer journey organizes discovery, not a required dependency graph:

| Job | Products |
|---|---|
| Plan and remember | Roady, Mnemos |
| Build and automate | Scout, MCP Go/Rust, Agent Go |
| Verify and secure | Vee, Nox, Warden |
| Manage and operate | TokenOps, RollOps, Chronos |

Product sites retain their own customer messaging, onboarding, documentation and business model. Klarlabs.de acts as the discovery hub. Cross-links should be contextual and optional.

## Product positioning

| Product | Customer outcome | Near-term role |
|---|---|---|
| Nox | Secure AI-built applications with trustworthy defensive security findings | Flagship; validate demand for decision-quality security intelligence |
| TokenOps | Understand and control AI coding costs across providers | Commercial validation; no-setup entry point and team governance |
| Vee | Verify code changes before shipping | Establish evidence-backed local change assurance, not generic AI review |
| Scout | Simplify browser automation | Test organic discovery and developer activation |
| Roady | Maintain a durable plan of record for coding agents | Independent ecosystem product |
| Mnemos | Preserve evidence-backed agent memory | Independent ecosystem product |
| Warden | Enforce explicit quality and provenance gates | Independent ecosystem product |
| Libraries | Build dependable developer infrastructure | Open-source credibility and adoption |

Pet Medical and KraftSport Coach have distinct audiences and should not compete for attention in developer onboarding. Armada retains its own Jira marketplace funnel. Research and new protocol experiments remain in incubation until a specific unmet need is established.

## Website experience

### Klarlabs.de

Proposed hero:

> **Ship AI-built software with confidence.**
>
> Independent developer tools to secure code, verify changes and keep AI spending under control.

Primary CTA: Explore developer tools. Secondary CTA: See the engineering evidence.

1. Featured products, with a job, current maturity, example and explicit next action.
2. Developer journey, organized by the customer problems above.
3. Evidence and writing, with reproducible results and links to relevant products.
4. Open-source directory, organized by capability and language.
5. Studio ventures and Labs, visually distinct from the primary developer journey.
6. Studio identity, clear contact/support and legal links.

Keep the existing Klarlabs design system and visual identity. Do not redesign solely for aesthetics.

### Product pages

Use the existing [Nox site](https://nox-hq.dev/) as a reference for product-specific structure. It already has a clear proposition, installation path, demo, comparison pages, enterprise contact, technical writing and an Intelligence destination. Do not recreate it on Klarlabs.de. Link to it.

Each live product page should answer: who is this for, what does it do, what is the first useful result, how can I try it, what does it cost or what is its maturity, where is the evidence and how can I get support? For beta products, label beta; for unreleased products, do not imply availability.

TokenOps should make the free individual onboarding path visible before its team offering:

`npx @klarlabs-studio/tokenops checkup`

### Technical discoverability

- Resolve [#52](https://github.com/klarlabs-studio/klarlabs/issues/52): semantic product headings, links and descriptions in initial HTML; Lit enhancement must not hide essential discovery.
- Add sitemap, robots.txt, product-specific metadata and social previews; use accurate structured data.
- Correct inconsistent Writing navigation.
- Include Vee and the Rust MCP library in the appropriate product/library data once its current status and destination are verified.
- Provide accessible navigation with JavaScript disabled, responsive layout and useful link labels.
- Preserve existing URLs or redirect them intentionally.

## Delivery sequence (12-week working plan)

| Phase | Work | Exit evidence |
|---|---|---|
| Weeks 1–2 | Studio messaging, semantic HTML, directory, CTA and funnel baseline | All featured products discoverable; working destination links and documented baseline |
| Weeks 3–4 | Nox distribution using existing technical content and product site; clarify free/paid distinction as validated | Customer conversations, qualified interest and learning about intelligence value |
| Weeks 5–6 | TokenOps no-setup onboarding and team-governance validation | First useful result, repeat use, willingness to pay |
| Weeks 7–8 | Scout distribution experiment; Vee evidence and onboarding | Organic-to-activated conversion and review actionability evidence |
| Weeks 9–12 | Review adoption, retention, customer evidence and cost of supporting products | Explicit decision to invest, iterate or defer each commercial bet |

These are hypotheses and review gates, not promises, sales forecasts or a mandate to launch all products. Sequence effort by observed customer signal.

## Measurement

Separate awareness, activation, retention and commercial validation:

- **Awareness:** qualified website visits, referrals, organic GitHub stars and star growth.
- **Activation:** first installation/first useful result, time-to-value, unique clones (where available).
- **Retention:** repeat use or opt-in evidence of recurring workflows; external contributors and feedback.
- **Commercial:** qualified conversations, pilots, willingness to pay and paid conversion.
- **Quality guardrails:** customer-reported accuracy/usability, support burden, reliability and privacy.

Stars are interest, not customer counts. Download requests contain automation, CI and mirrors; release-day spikes must be accounted for. Use privacy-preserving measurement and avoid collection of source code, prompts, credentials or other sensitive material. Publish only substantiated claims. Do not imply customers or commercial traction that have not been verified.

## Operating principle

Review the portfolio monthly. Commercial effort should be concentrated on Nox and TokenOps, with Scout as a distribution experiment and Vee as a validation track. Maintain the open-source infrastructure and independent ventures with explicit scope. No new standalone commercial launch without a clear demand hypothesis and an acquisition path.

The goal is not to stop building. It is to make the things we build easier to discover, evaluate, trust and adopt.
