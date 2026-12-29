export type ProductTheme = 'dark' | 'light';
export type ProductStatus = 'live' | 'beta' | 'coming-soon';
export type ProductLine = 'secure' | 'remember' | 'operate';

export interface ProductFeature {
  heading: string;
  body: string;
}

export interface ProductLink {
  label: string;
  href: string;
}

/** A further part of a product page: a text, cards, commands to copy, links. */
export interface ProductSection {
  label: string;
  intro?: string;
  items?: ProductFeature[];
  commands?: { caption: string; code: string }[];
  links?: ProductLink[];
}

export interface Product {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  theme: ProductTheme;
  /** Product brand accent; the Klarlabs accent when the product has none. */
  accent?: string;
  status: ProductStatus;
  /** Maturity in the product's own words, shown instead of the generic status label. */
  statusLabel?: string;
  problem: string;
  solution: string;
  features: ProductFeature[];
  ctaHref?: string;
  ctaLabel?: string;
  /** The public repository, as a second button beside the first one. */
  repoHref?: string;
  /** Shown after the features. */
  sections?: ProductSection[];
  /** Path under public/ to a square logo with a transparent background. */
  logo?: string;
  favicon?: string;
  /**
   * The line of the AI-infrastructure family this product belongs to. Products
   * without one are studio work outside that story, listed in the compact
   * "Also from the studio" row rather than the main product grid.
   */
  line?: ProductLine;
}

/**
 * Product inventory — Design System v2.
 * Copy marked DRAFT pending review by Felix.
 */
export const products: Product[] = [
  {
    slug: 'vorhut',
    line: 'operate',
    name: 'Vorhut',
    tagline: 'Predict incidents before they happen.',
    description: 'AI-powered incident prediction and governed auto-remediation.',
    theme: 'dark',
    accent: '#6366F1',
    status: 'beta',
    // Vorhut README, "Status": pre-revenue, design-partner pilot.
    statusLabel: 'Design-partner pilot',
    problem:
      'Operations teams react. Telemetry piles up in dashboards, anomalies surface as outages, and remediation is a 3 a.m. runbook under pressure.',
    solution:
      'Vorhut sits on the observability stack you already pay for — Datadog, Prometheus, OpenSearch — detects anomalies, predicts outages, and remediates under explicit governance. Workflows graduate from draft to shadow to auto-execution only after the evaluation harness clears them.',
    features: [
      { heading: 'Pattern detection', body: 'Threshold, error-rate, and trend detectors with calibration and confidence scoring — over-confident detectors stay out of the queue.' },
      { heading: 'Governed remediation', body: 'Runtime Policy Language gates every action by confidence, blast radius, scope, and environment. Operators stay in the loop until the loop is proven.' },
      { heading: 'Blast-path topology', body: 'Walks the service dependency graph to surface every downstream service an incident will touch — before approval.' },
      { heading: 'Multi-agent fleet', body: 'Pipeline-scoped agents own slices of the topology, each with its own tool allowlist and scope filter.' },
    ],
    ctaHref: 'https://vorhut.dev',
    ctaLabel: 'Open Vorhut',
  },
  {
    slug: 'rollops',
    logo: '/logos/rollops-mark.svg',
    favicon: '/logos/rollops-favicon.svg',
    line: 'operate',
    name: 'RollOps',
    tagline: 'Ship the same release through every environment.',
    description: 'Open-source software delivery with immutable releases, reviewed deployment plans, verification, and rollback.',
    theme: 'dark',
    accent: '#38BDF8',
    status: 'live',
    problem:
      'Operators, CI jobs, and agents can all deploy software. When they use different tools and policies, it is hard to tell exactly what shipped, who approved it, or which release can be restored.',
    solution:
      'RollOps v1 gives every caller the same delivery workflow. Register a digest-pinned artifact, review the plan, verify the deployment, and promote the release. Run it locally with SQLite or self-host the daemon on a VPS or Kubernetes.',
    features: [
      { heading: 'Immutable releases', body: 'Tie each release to a source revision and artifact digests. Promote the same build through environments and see the evidence in its deployment timeline.' },
      { heading: 'Reviewed changes', body: 'Approve an exact plan, gate promotion on verification, and restore a verified release through a reviewed rollback plan.' },
      { heading: 'Shared policy', body: 'Operate through the CLI, dashboard, HTTP, gRPC, MCP, or GitOps. Every entry point uses the same deployment policy.' },
      { heading: 'v1 in production', body: 'The December 2026 cutover migrated 12 GitOps watches and verified 37 Kubernetes workloads across 11 namespaces. All 37 matched their registered v1 image baselines.' },
    ],
    ctaHref: 'https://github.com/klarlabs-studio/rollops',
    ctaLabel: 'Get RollOps v1',
  },
  {
    slug: 'tokenops',
    line: 'operate',
    logo: '/logos/tokenops.svg',
    name: 'TokenOps',
    tagline: "Know what's left. Set what's allowed. Let your agents work.",
    description: 'Guardrails for coding agents: what is left on every AI plan, steering inside the session, and limits your agents respect. Local-first; prompts never leave your machine.',
    theme: 'dark',
    accent: '#C6F432',
    status: 'live',
    problem:
      'Coding agents now run for hours across several plans at once — Claude, Codex, Cursor, Copilot, API keys. Each vendor shows its own meter in its own place, so the cutoff arrives mid-refactor, a looping agent burns an hour of the window before anyone looks, and an unattended run has no moment where someone asks "should this keep going?"',
    solution:
      'TokenOps reads every plan and account your agents draw on, more than 80 providers, and acts inside the session before a limit, a budget or a rule you set is crossed. It runs as a local daemon with a menu bar app, a status line and MCP tools for the agent itself; prompts and code never leave the machine. Teams share the same guardrails on the hosted team plane, free during the beta.',
    features: [
      { heading: 'Know what is left', body: 'Every 5-hour, weekly and monthly window in one view, with its pace and its reset — in the menu bar, the status line and the agent\'s own context. A reading that stopped shows its age, never passes for current.' },
      { heading: 'Steer the session it is in', body: 'A loop breaker pauses the call that repeats with nothing changed, a redundant file read is refused before it costs a token, and long command output is cut to what the agent needs.' },
      { heading: 'Set what is allowed', body: 'Action boundaries on session cost, the last of a plan or a bigger model start in shadow, then enforce. Only a person at a terminal can approve — never the agent that was stopped.' },
      { heading: 'Shared, not surveilled', body: 'The team plane rolls up derived figures by team, repository and kind of work — never prompts, files or paths. Owners set signed rules members can tighten but never loosen. Hosted in Germany.' },
    ],
    ctaHref: 'https://team.klarlabs.de',
    ctaLabel: 'Open TokenOps',
  },
  {
    slug: 'mnemos',
    line: 'remember',
    name: 'Mnemos',
    tagline: 'Self-hosted memory that thinks — and gets better with use.',
    description: 'A self-hosted memory + evidence layer for AI agents — with a full cognitive layer that consolidates, forgets, predicts, and learns from its own errors. No vendor cloud, no LLM.',
    theme: 'dark',
    accent: '#0891B2',
    status: 'live',
    problem:
      'AI agents forget, or remember wrong. Hosted memory services meter every call and hold your data; vector stores retrieve but keep no structure, no evidence, no sense of what contradicts what. And a memory that only ever grows is a memory that rots — it never learns which of its beliefs were actually right.',
    solution:
      'Mnemos is a memory layer you run yourself: every claim carries its evidence, every contradiction surfaces, and a cognitive layer runs the background work a brain does. It consolidates duplicates and forgets what has decayed (while protecting what matters); it makes falsifiable predictions, measures its own error when reality arrives, and spends that error to keep confirmed beliefs and let go of refuted ones; it distils recurring experience into reusable skills and tunes them by how well they actually work. All deterministic, with no model in the loop.',
    features: [
      { heading: 'Evidence, not vibes', body: 'Every claim links back to the source it came from, and contradictions are first-class — surfaced in the query response, not silently overwritten. Bi-temporal, so you can ask what was believed at any point in time.' },
      { heading: 'A brain, not a bucket', body: 'A scheduled "sleep" pass consolidates and forgets; salience protects what matters; retrieval fuses dense and sparse, grades itself, spends effort by the stakes, and follows the current train of thought. An abstain gate lets an agent say "I don\'t know enough" instead of confabulating. All with no LLM.' },
      { heading: 'Gets better with use', body: 'Mnemos closes the loop on prediction error: it predicts, checks itself against what happened, and routes that surprise into what it keeps, forgets, and rehearses. It turns experience into skills that self-tune by outcome, routes a question to whichever agent knows most, and recognises when it has "seen this shape before."' },
      { heading: 'Self-hosted & deterministic', body: 'A single Go binary on your infrastructure. No vendor cloud, no per-call billing on your own recall, no data leaving your servers. Five storage backends; MIT-licensed.' },
      { heading: 'Drops into any runtime', body: 'HTTP, CLI, gRPC, and MCP entrypoints plus first-party Python / TypeScript / Go SDKs. Works with Claude Code, Cursor, LangGraph, CrewAI, or your own agent.' },
    ],
    ctaHref: 'https://github.com/klarlabs-studio/mnemos',
    ctaLabel: 'View on GitHub',
  },
  {
    slug: 'pet-medical',
    name: 'Pet Medical',
    tagline: 'Calm health intelligence for your pet.',
    description: 'See your pet’s health drift months before the next vet visit.',
    theme: 'light',
    accent: '#0EA5E9',
    status: 'beta',
    problem:
      'A lab value looks fine in isolation, but you sense something has changed. Records live in PDFs, notebooks, and memory — and most pet apps just wrap an LLM around your data and call it a diagnosis.',
    solution:
      'Pet Medical watches lab values, weight, and behavior over months with a deterministic signal engine — built for chronic-condition and senior animals. Thor, your animal’s AI helper, explains what changed and what to do next. Calm framing, transparent confidence, never a diagnosis.',
    features: [
      { heading: 'Deterministic, not generative', body: 'Seven signal types — thresholds, drift, baseline deviation, persistence, and more. Every concern reproducible from the same inputs; Thor explains, never invents.' },
      { heading: 'No red alerts. Ever.', body: 'Five severity tiers and language that names what changed without naming what could go wrong.' },
      { heading: 'Vet prep briefs', body: 'A 30-second summary of active concerns, recent changes, and suggested questions — shareable as PDF or secure link.' },
      { heading: 'EU-hosted, GDPR-first', body: 'Your data is never sold, never used for AI training.' },
    ],
    ctaHref: 'https://pet-medical.de',
    ctaLabel: 'Open Pet Medical',
  },
  {
    slug: 'kraftsport-coach',
    name: 'KraftSport Coach',
    tagline: 'Strength programming, engineered.',
    description: 'Programming, progression, and analysis — coached by IRI, the strength AI.',
    theme: 'light',
    accent: '#0D9488',
    status: 'beta',
    problem:
      'Strength progress stalls when programming is guesswork. Spreadsheets do not understand fatigue, RPE, or periodisation.',
    solution:
      'KraftSport Coach plans and adapts strength training — progression schemes, load management, and analysis built on how strength is actually trained. IRI, the AI coach inside, reads your logged sessions and adjusts the plan.',
    features: [
      { heading: 'Adaptive programming', body: 'IRI responds to logged performance — not a static spreadsheet.' },
      { heading: 'Load management', body: 'RPE and volume tracking that flags overreach before it costs a week.' },
      { heading: 'Progress analysis', body: 'Estimated 1RMs, trends, and PRs — clearly visualised.' },
    ],
    ctaHref: 'https://kraftsport-coach.de',
    ctaLabel: 'Open KraftSport Coach',
  },
  {
    slug: 'roady',
    line: 'remember',
    name: 'Roady',
    tagline: 'The plan-of-record for AI coding agents.',
    description: 'Spec, plan, and drift detection that survive context resets — file-based, git-versioned, MCP-native. Runs no model of its own.',
    theme: 'dark',
    accent: '#7C3AED',
    status: 'live',
    problem:
      'You pair with an agent on a multi-day feature. Three days in it has forgotten what was decided, rewritten the wrong thing, or quietly drifted off-spec — and nothing tells you which. Chat history is lossy across a reset, and the tracker your PM uses is not where the work is happening.',
    solution:
      'Roady keeps intent, plan, and execution state as durable files in the repo, and continuously diffs them against reality. Every task carries a citation back to the document that motivated it, every state change lands in a hash-chained log, and every operation is an MCP tool your agent can call. It holds no API key: it assembles the context a model needs and hands it to the agent that already has one.',
    features: [
      { heading: 'Drift detection', body: 'Diffs intent against plan against code — including a plan the repository has quietly moved past. Exits non-zero, so it gates CI.' },
      { heading: 'Provenance you can audit', body: 'Every event records the agent and session behind it. Ask which agent touched a task and what evidence backs it.' },
      { heading: 'Reports, not dashboards', body: 'A self-contained progress document you can email, commit, or publish. Nothing to host, nothing to log into.' },
      { heading: 'Bidirectional tracker sync', body: 'Linear, Jira, GitHub, Trello, Asana, Notion. Status and priority flow both ways; your policy guards travel with them.' },
    ],
    ctaHref: 'https://github.com/klarlabs-studio/roady',
    ctaLabel: 'Open Roady',
  },
  {
    slug: 'nox',
    line: 'secure',
    logo: '/logos/nox.webp',
    name: 'Nox',
    tagline: 'The security scanner that understands your AI app.',
    description:
      'Open-source, offline-first security scanner for AI applications and the software around them: prompts, agents, MCP servers, secrets, dependencies, infrastructure and code.',
    theme: 'dark',
    accent: '#3B82F6',
    status: 'live',
    problem:
      'Software with AI features breaks in new places: a prompt that takes orders from a stranger, an agent with more rights than it needs, an MCP server that changes after you approved it. The classic risks are still there too. Checking all of that by hand at the end does not keep up with how fast code is written today.',
    solution:
      'Nox brings both into one scan. It knows how LLM features, agents and MCP servers fail, and it covers secrets, dependencies, infrastructure and your own code in the same pass. The scan is deterministic: the same input gives the same result. It runs on your machine, in your editor, in CI and inside your coding agent, so feedback arrives while the change is still fresh. Open source under Apache-2.0.',
    features: [
      { heading: 'Built for AI applications', body: 'Follows untrusted input from the request to the model call, across functions and files, and model output on to where it could do harm. Findings map to the OWASP Top 10 lists for LLM, MCP and agentic applications.' },
      { heading: 'Proof, not alarms', body: 'nox attack turns findings into exploit hypotheses and, only when you authorise it, tests them against a running target. A finding is confirmed by reproduction, never by a model’s opinion.' },
      { heading: 'Fixes, not just findings', body: 'nox fix plans, applies, and verifies dependency and action-pin upgrades. The Remediate GitHub Action opens the pull request for you.' },
      { heading: 'Says what it could not check', body: 'When a lookup fails or a part of the scan could not run, the report names it instead of passing in silence.' },
    ],
    sections: [
      {
        label: 'What it looks for',
        items: [
          { heading: 'Prompts and models', body: 'Prompt injection where a request reaches a model, secrets or personal data that end up in a vector store, and model output that reaches code or a database.' },
          { heading: 'Agents and MCP servers', body: 'Agents with risky combinations of tools, instructions hidden in the files that steer a coding agent, and MCP servers with poisoned, shadowed or changed tools.' },
          { heading: 'Your own code', body: 'Injection, cross-site scripting, path traversal, server-side request forgery and more, followed from where input arrives to where it does damage.' },
          { heading: 'Secrets and personal data', body: 'API keys, tokens, passwords and private keys, also in the Git history, and patterns of personal, financial and health data.' },
          { heading: 'Dependencies', body: 'Known vulnerabilities, packages your code imports but no manifest declares, a typical slip of generated code, and sources that cannot be verified.' },
          { heading: 'Infrastructure', body: 'Dockerfiles, Terraform, Kubernetes, Helm, Docker Compose and GitHub Actions: excess rights, open access, unpinned images and actions.' },
        ],
      },
      {
        label: 'Try it',
        intro: 'Nox is one command-line program and needs no account. The exit code is the verdict: 0 for nothing found, 1 for findings, 2 if the scan could not run.',
        commands: [
          { caption: 'Install with Homebrew, on macOS or Linux', code: 'brew install --cask felixgeelhaar/tap/nox' },
          { caption: 'Or with Go', code: 'go install github.com/nox-hq/nox/cmd/nox@latest' },
          { caption: 'Scan the current folder', code: 'nox scan .' },
          { caption: 'The same, without any network connection', code: 'nox scan . --offline' },
          { caption: 'Write every report format', code: 'nox scan . --format all --output reports/' },
        ],
      },
      {
        label: 'Where it fits in',
        items: [
          { heading: 'In CI', body: 'The Nox GitHub Action comments on the lines of a pull request and hands its findings to GitHub code scanning as SARIF.' },
          { heading: 'With your coding agent', body: 'nox serve is an MCP server. An agent can scan, read findings and plan fixes. The few tools that change something ask for an explicit confirmation.' },
          { heading: 'In your editor', body: 'Findings appear as you save, in VS Code and JetBrains IDEs, through the language server that comes with Nox.' },
          { heading: 'In your reports', body: 'JSON, SARIF, a standalone HTML report, software bills of materials in CycloneDX and SPDX, and an inventory of the AI components it found.' },
        ],
      },
      {
        label: 'What leaves your machine',
        intro: 'The scan itself runs locally and does not upload your source code. What goes over the network depends on what you use, and every scan names each kind of request it made.',
        items: [
          { heading: 'Offline', body: 'With --offline a scan opens no network connection at all.' },
          { heading: 'A normal scan', body: 'Asks NOX Intelligence about your dependencies by name and version, and checks the answers against OSV.dev. Depending on the project it also fetches public files, such as base images or Go modules.' },
          { heading: 'Contributing, if you want to', body: 'Off by default. If you turn it on, Nox shares redacted facts about findings: never code, file paths or secrets. Reports about how findings develop over time need a second consent of their own.' },
          { heading: 'AI features you connect', body: 'nox explain and some plugins ask a model that you configure. They send it findings and, depending on the feature, pieces of code. A scan does not need them.' },
        ],
        links: [{ label: 'The full list of requests', href: 'https://github.com/Nox-HQ/nox/blob/main/docs/intelligence.md#what-leaves-the-machine' }],
      },
      {
        label: 'Make it yours',
        intro: 'Official plugins add more, for example reachability analysis, container images, running Kubernetes workloads and compliance frameworks. They are signed through Sigstore, and Nox checks the signature before it installs one. Your own rules are a YAML file away.',
        links: [
          { label: 'Browse the plugins', href: 'https://nox-hq.dev/plugins' },
          { label: 'How the marketplace works', href: 'https://github.com/Nox-HQ/nox/blob/main/docs/marketplace.md' },
        ],
      },
      {
        label: 'Go deeper',
        links: [
          { label: 'Source code on GitHub', href: 'https://github.com/Nox-HQ/nox' },
          { label: 'Releases', href: 'https://github.com/Nox-HQ/nox/releases' },
          { label: 'Usage guide', href: 'https://github.com/Nox-HQ/nox/blob/main/docs/usage.md' },
          { label: 'nox-hq.dev', href: 'https://nox-hq.dev' },
          { label: 'NOX Intelligence', href: '/products/nox-intelligence/' },
          { label: 'Why Nox came first: the story', href: '/writing/building-a-software-factory/' },
        ],
      },
    ],
    ctaHref: 'https://nox-hq.dev/get-started',
    ctaLabel: 'Get started with Nox',
    repoHref: 'https://github.com/Nox-HQ/nox',
  },
  {
    slug: 'vee',
    line: 'secure',
    name: 'Vee',
    tagline: 'Verify code changes before you ship them.',
    description:
      'Local-first review of code changes with the reviewers you configure, and a deterministic quality gate that decides. Open source, MIT.',
    theme: 'dark',
    status: 'beta',
    // v0.1.0 is published; before 1.0, minor versions may change configuration and output contracts (CHANGELOG).
    statusLabel: 'Early · v0.1',
    problem:
      'Coding agents produce changes faster than anyone reads them. A review that is only a model’s opinion leaves no record of what was checked, against which version of the code, or why the change was allowed to ship.',
    solution:
      'Vee captures a change as a content-addressed snapshot, runs the reviewers you configure — a coding-agent CLI you already use, such as Codex or Claude Code, or an OpenAI-compatible API — and evaluates a local, deterministic policy that decides whether the change passes. Reviews, findings and gate decisions are stored in the repository under .vee/, so every decision can be checked against the exact change it was made for. Vee is a Rust CLI with an MCP server for coding agents and an optional local UI. Open source, MIT.',
    features: [
      { heading: 'A gate, not an opinion', body: 'The policy runs locally and deterministically, and the exit code follows it: 0 pass, 1 block, 2 incomplete. When a reviewer could not see part of a change, the review says so instead of passing it.' },
      { heading: 'Reviews where you work', body: 'An optional pre-push hook stops a push the gate blocks, the Claude Code and Codex plugin reviews an agent’s changes before it finishes its turn, and vee init --ci github reviews every pull request on your own runner.' },
      { heading: 'Fixes that have to prove themselves', body: 'vee steward fixes what keeps a branch from passing its gate, one problem at a time. A fix is kept only when a new review finds nothing new that blocks and no verification that passed breaks.' },
      { heading: 'Evidence other tools can check', body: 'Export a gate decision as an in-toto attestation for supply-chain tools, and findings as SARIF 2.1.0 for code scanning.' },
    ],
    ctaHref: 'https://github.com/klarlabs-studio/vee',
    ctaLabel: 'Install Vee from GitHub',
  },
  {
    slug: 'scout',
    logo: '/logos/scout.webp',
    name: 'Scout',
    tagline: 'Browser automation from one Go binary.',
    description:
      'A CLI, an MCP server for your agents and a Go library on one engine, with browser actions you can verify. Open source, MIT.',
    theme: 'dark',
    // The blue of Scout's own logo.
    accent: '#3B82F6',
    status: 'live',
    statusLabel: 'Stable · v1',
    problem:
      'An agent or a Go service that works through a web page needs to know whether an action took effect. When a response is lost after a change may already have been committed, a blind retry can do the work twice.',
    solution:
      'Scout is a local-first browser execution engine. One statically linked scout binary gives you a CLI, an MCP server that gives any MCP-aware agent a browser, a chat UI and a Go library, all on the same engine. An action can carry a postcondition, such as expected text or a URL, and Scout reports whether it was verified. Core browser actions need no inference provider; a local run uses the Chrome or Chromium you already have installed. Open source, MIT.',
    features: [
      { heading: 'Actions you can verify', body: 'Pass expected text, a URL or a field value, and Scout reports whether the page reached it. A failed postcondition exits nonzero, with a JSON error for shell automation.' },
      { heading: 'One engine, four access points', body: 'A CLI for one-off reads and actions, an MCP server for agents, a Go library with middleware composition, and a conversational chat UI.' },
      { heading: 'Uncertainty kept, not replayed', body: 'With a durable task store, an interrupted browser mutation is recorded as uncertain instead of being run again. Your service checks its own state and records the resolution.' },
      { heading: 'Outputs sized for agents', body: 'Page observations and extractions are bounded and paged, so an agent reads what it needs rather than the whole page.' },
    ],
    ctaHref: 'https://klarlabs-studio.github.io/scout/',
    ctaLabel: 'Read the Scout docs',
  },
  {
    slug: 'nox-intelligence',
    line: 'secure',
    logo: '/logos/nox.webp',
    name: 'NOX Intelligence',
    tagline: 'Vulnerability answers you can verify, not just trust.',
    description: 'The advisory service behind every Nox scan — everything OSV.dev knows plus what the NOX network has found, checked against OSV.dev on every lookup.',
    theme: 'dark',
    accent: '#A371F7',
    status: 'live',
    problem:
      'Your scanner trusts one vulnerability database. When it is wrong, late, or down, you find out from an incident — and the risks that come with AI-written code, like packages a model invented, are in no database at all.',
    solution:
      'NOX Intelligence answers every dependency lookup with everything OSV.dev returns, plus what the NOX network has found — never less. The Nox scanner verifies that on every run and restores anything missing, so a bad day for the service cannot cost you a finding. Answers come from a continuously synced mirror in about half a second; lookups carry package names and versions, never source code. It is on by default in every Nox scan, with no sign-up and no API key.',
    features: [
      { heading: 'A guarantee, not a promise', body: 'Every answer is the union with OSV.dev, and the scanner checks it. When the mirror cannot vouch for an answer, the service asks OSV.dev live instead of guessing.' },
      { heading: 'Fast enough for every commit', body: 'About half a second for a typical lookup, with EPSS, CISA KEV, and reachability context included — free.' },
      { heading: 'AI supply chain', body: 'A signed weekly blocklist of package names language models are likely to hallucinate, and an advisory feed for MCP packages — so the tools your agents call are covered like any other dependency.' },
      { heading: 'Evidence that cannot be gamed', body: 'Opt in, and your scans become independent evidence. Confidence counts distinct reporters, not repeated scans, and only people notify maintainers or publish a disclosure.' },
    ],
    ctaHref: 'https://intel.klarlabs.de',
    ctaLabel: 'Open NOX Intelligence',
  },
  {
    slug: 'armada',
    name: 'Armada',
    tagline: 'Mission control for Jira at scale.',
    description: 'Launch, track, and govern campaigns across 50+ Jira teams.',
    theme: 'dark',
    accent: '#0D9488',
    status: 'live',
    problem:
      'Coordinating work across 50+ teams should not require 50+ spreadsheets. Security patches stall in scattered backlogs, compliance tasks lose their audit trail, and nobody can answer "are we delivering value?" at renewal.',
    solution:
      'Armada turns Jira into mission control for large-scale campaigns: one-click fan-out to 50+ teams, outcome metrics, audit-ready governance, and BYOK AI postmortems — inside the Jira your operators already use.',
    features: [
      { heading: 'Campaign launch', body: 'One click creates 50+ linked issues across projects — atomic, templated, with rollback on failure.' },
      { heading: 'Governance + audit', body: 'Approval gates, 180-day audit log, one-click CSV export. Compliance-grade without leaving Jira.' },
      { heading: 'Outcome metrics', body: 'Time-to-launch, completion, recall rate, drift, AI spend — derived from real events, not opinions.' },
      { heading: 'BYOK AI postmortems', body: 'Your provider key, your residency, your retention — OpenAI, Anthropic, Azure, or custom.' },
    ],
    ctaHref: 'https://armada.run',
    ctaLabel: 'Open Armada',
  },
  {
    slug: 'devatlas',
    name: 'DevAtlas',
    tagline: 'One place that knows every service you run.',
    description: 'An internal developer portal built on a context lake — services, ownership, dependencies, and operational history unified for humans and AI agents.',
    theme: 'dark',
    accent: '#059669',
    status: 'coming-soon',
    problem:
      'Engineering context is scattered — ownership in a wiki, dependencies in someone’s head, SLOs in Datadog, incidents in PagerDuty. When a service breaks at 3 a.m., nobody can answer "who owns this and what does it touch?" — and the AI agents you point at your stack inherit the same blindness.',
    solution:
      'DevAtlas ingests from the tools you already run — GitHub, GitLab, Jira, PagerDuty, Datadog — into a single context lake: a live catalog of services, dependencies, ownership, and operational history. Humans self-serve answers; AI agents consume the same context under RBAC, tenant isolation, and audit logging. Ask in plain language "what breaks if service X goes down?" and get an answer grounded in the graph, not a guess.',
    features: [
      { heading: 'Context lake, not another wiki', body: 'Connectors keep the catalog in sync with reality — services, APIs, dependencies, tech stacks, SLOs, and incident history flow in from GitHub, Jira, PagerDuty, and Datadog automatically.' },
      { heading: 'Blast radius on demand', body: '"What breaks if this goes down?" answered from the live dependency graph — before you deploy, not after the incident.' },
      { heading: 'Governed by default', body: 'RBAC, PostgreSQL row-level tenant isolation, full audit logging, and tiered rate limits on every endpoint. Safe enough for agents to act on.' },
      { heading: 'Built for human + agent', body: 'Ask DevAtlas in natural language, or let AI agents consume the same governed context for AIOps, anomaly detection, and always-current docs.' },
    ],
  },
  {
    slug: 'nexa',
    name: 'Nexa',
    tagline: 'Your personal finances, on autopilot.',
    description: 'A personal finance operating system powered by intelligent agents.',
    theme: 'light',
    accent: '#8B5CF6',
    status: 'coming-soon',
    problem:
      'Financial life is scattered across banks, insurers, employers, portals, and inboxes — with no single owner. Documents get lost, deductions get missed, and paperwork waits until it is urgent.',
    solution:
      'Nexa is a personal finance operating system powered by intelligent agents. Delegate taxes, documents, deadlines, and obligations to an agent that collects, organizes, and optimizes year-round — with full transparency and control. You focus on decisions; Nexa handles the administration. Starting with German tax.',
    features: [
      { heading: 'Continuous, not seasonal', body: 'Works through the year — not a panicked week in spring. Nothing missed, no deadline blown.' },
      { heading: 'Document intelligence', body: 'Messy real-world paperwork read, organized, and remembered — across years and life events.' },
      { heading: 'Transparent agency', body: 'The agent explains what it does and why. You stay in control of every action.' },
    ],
  },
  {
    slug: 'lexora',
    name: 'Lexora',
    tagline: 'Regulation, operationalized.',
    description: 'A regulatory operating system — obligations turned into executable workflows.',
    theme: 'light',
    accent: '#0D9488',
    status: 'coming-soon',
    problem:
      'GDPR, the EU AI Act, DORA, NIS2, CRA — regulations are fragmented, frequently updated, and operationally disconnected. "Can we launch this feature?" should not require a consulting engagement.',
    solution:
      'Lexora transforms regulations into executable operational workflows: regulation → obligation → control → process → evidence. Instead of proving compliance after the fact, organizations see what applies, what to do, and stay compliant continuously as systems and rules evolve.',
    features: [
      { heading: 'Obligation mapping', body: 'Which regulations apply, what they require, and what changed — in one place.' },
      { heading: 'Executable workflows', body: 'Obligations become concrete actions with owners — not PDF checklists.' },
      { heading: 'Evidence continuity', body: 'Evidence collected as work happens. Audit-ready by default, not by fire drill.' },
    ],
  },
];

export interface ProductLineInfo {
  id: ProductLine;
  title: string;
  summary: string;
}

/** The AI-infrastructure family, in the order the home page tells it. */
export const productLines: ProductLineInfo[] = [
  { id: 'secure', title: 'Secure', summary: 'Find what AI-built software gets wrong, and prove which findings are real.' },
  { id: 'remember', title: 'Remember & plan', summary: 'Memory and a plan of record that keep agents on track across sessions.' },
  { id: 'operate', title: 'Operate', summary: 'Keep agents within their limits, and predict and remediate incidents, under explicit governance.' },
];

/** Products in a line, in inventory order. */
export const productsIn = (line: ProductLine): Product[] => products.filter((p) => p.line === line);

/** Studio work outside the AI-infrastructure family. */
export const alsoFromStudio: Product[] = products.filter((p) => !p.line);

export type OssLanguage = 'Go' | 'TypeScript' | 'Rust';

export interface OssLibrary {
  name: string;
  language: OssLanguage;
  description: string;
  repoHref: string;
  docsHref?: string;
  docsLabel?: string;
}

export interface OssGroup {
  title: string;
  libraries: OssLibrary[];
}

const gh = (repo: string) => `https://github.com/klarlabs-studio/${repo}`;
const godoc = (repo: string) => `https://pkg.go.dev/github.com/klarlabs-studio/${repo}`;
// Most Go libs publish under the go.klarlabs.de vanity import path, whose last
// segment differs from the repo name (agent-go -> agent, mcp-go -> mcp, …).
const vdoc = (mod: string) => `https://pkg.go.dev/go.klarlabs.de/${mod}`;

/**
 * Open-source libraries grouped by role — mirrors the org overview at
 * github.com/klarlabs-studio so the portfolio reads as a coherent stack
 * rather than a flat list of repos.
 */
export const ossGroups: OssGroup[] = [
  {
    title: 'Agent infrastructure',
    libraries: [
      { name: 'agent-go', language: 'Go', description: 'State-driven AI agent runtime for Go.', repoHref: gh('agent-go'), docsHref: vdoc('agent'), docsLabel: 'pkg.go.dev' },
      { name: 'axi-go', language: 'Go', description: 'Safe, auditable execution kernel for AI agent tools.', repoHref: gh('axi-go'), docsHref: vdoc('axi'), docsLabel: 'pkg.go.dev' },
      { name: 'mnemos', language: 'Go', description: 'Self-hosted memory brain for AI agents: evidence-backed claims, contradiction detection, and a cognitive layer that consolidates, forgets, predicts, and learns from its own errors — gets better with use, no vendor cloud, no LLM required.', repoHref: gh('mnemos'), docsHref: vdoc('mnemos'), docsLabel: 'pkg.go.dev' },
      { name: 'chronos', language: 'Go', description: 'Time-series pattern detection for AI agents — trends, spikes, drops, anomalies as structured signals.', repoHref: 'https://github.com/felixgeelhaar/chronos', docsHref: 'https://pkg.go.dev/github.com/felixgeelhaar/chronos', docsLabel: 'pkg.go.dev' },
      { name: 'mcp-rs', language: 'Rust', description: 'Rust port of mcp-go with a typed server API — a tested core, not yet full mcp-go parity.', repoHref: gh('mcp-rs'), docsHref: 'https://klarlabs-studio.github.io/mcp-rs/', docsLabel: 'API docs' },
      { name: 'mcp-go', language: 'Go', description: 'Go framework for building MCP servers.', repoHref: gh('mcp-go'), docsHref: vdoc('mcp'), docsLabel: 'pkg.go.dev' },
      { name: 'scout', language: 'Go', description: 'Browser automation. One binary, no Node, no Python.', repoHref: gh('scout'), docsHref: vdoc('scout'), docsLabel: 'pkg.go.dev' },
      { name: 'briefkasten', language: 'Go', description: 'Any mailbox as an MCP server — list, fetch, send, search.', repoHref: gh('briefkasten'), docsHref: vdoc('briefkasten'), docsLabel: 'pkg.go.dev' },
    ],
  },
  {
    title: 'Resilience & observability',
    libraries: [
      { name: 'fortify', language: 'Go', description: 'Composable resilience for Go: circuit breaker, retry, rate limit, timeout — one API.', repoHref: gh('fortify'), docsHref: vdoc('fortify'), docsLabel: 'pkg.go.dev' },
      { name: 'fortify-ts', language: 'TypeScript', description: 'Composable resilience for TypeScript: circuit breaker, retry, rate limit, bulkhead, fallback.', repoHref: gh('fortify-ts') },
      { name: 'bolt', language: 'Go', description: 'Zero-allocation slog handler for Go, with first-class OpenTelemetry.', repoHref: gh('bolt'), docsHref: vdoc('bolt'), docsLabel: 'pkg.go.dev' },
      { name: 'auth-go', language: 'Go', description: 'Auth for Go — magic link, password, TOTP, passkeys, sessions.', repoHref: gh('auth-go'), docsHref: godoc('auth-go'), docsLabel: 'pkg.go.dev' },
    ],
  },
  {
    title: 'Developer tooling',
    libraries: [
      { name: 'coverctl', language: 'Go', description: 'Coverage your AI coding agent checks before commit — domain-aware, MCP-native.', repoHref: gh('coverctl'), docsHref: vdoc('coverctl'), docsLabel: 'pkg.go.dev' },
      { name: 'statekit', language: 'Go', description: 'Go-native statecharts, XState-JSON compatible.', repoHref: gh('statekit'), docsHref: vdoc('statekit'), docsLabel: 'pkg.go.dev' },
    ],
  },
];

/** Flat view of every library, derived from the grouped source. */
export const ossLibraries: OssLibrary[] = ossGroups.flatMap((g) => g.libraries);
