/**
 * The klarlabs.de discovery hub — what the home page leads with and how it is
 * organized. Source: docs/repositioning-strategy.md ("Website experience").
 *
 * Every fact here (maturity, example command, destination) comes from the
 * product's own README or release, as of December 2026. Product sites keep
 * their own messaging and onboarding; this file only points to them.
 */

const gh = (repo: string) => `https://github.com/klarlabs-studio/${repo}`;

/** A link to wherever a product actually lives. */
export interface Destination {
  label: string;
  href: string;
}

export type JourneyJob = 'plan' | 'build' | 'verify' | 'operate';

export interface FeaturedProduct {
  name: string;
  job: JourneyJob;
  /** The customer outcome, in one sentence. */
  outcome: string;
  /** Current maturity, stated plainly. */
  maturity: string;
  /** A first command, taken verbatim from the product README. */
  example: { command: string; result: string };
  /** The one next step, on the product's own destination. */
  next: Destination;
  /** Klarlabs overview page, where one exists. */
  overview?: string;
  logo?: string;
  /** Product brand accent; the Klarlabs accent when the product has none. */
  accent?: string;
}

/**
 * Featured products: the commercial focus named in the strategy (Nox and
 * TokenOps; Vee as validation track; Scout as distribution experiment).
 */
export const featured: FeaturedProduct[] = [
  {
    name: 'Nox',
    job: 'verify',
    outcome:
      'Secure AI-built applications: prompt injection, MCP and agent risks, secrets, dependencies and IaC in one deterministic scan that never uploads your source code.',
    maturity: 'Stable · v1 · Apache-2.0',
    example: { command: 'nox scan .', result: 'Findings as SARIF, CycloneDX and SPDX.' },
    next: { label: 'Get started on nox-hq.dev', href: 'https://nox-hq.dev' },
    overview: '/products/nox/',
    logo: '/logos/nox.webp',
    accent: '#3B82F6',
  },
  {
    name: 'TokenOps',
    job: 'operate',
    outcome:
      'Understand and control AI coding costs: what is left on every plan, and limits your agents respect. Local-first; prompts never leave your machine.',
    maturity: 'Pre-1.0 · free team beta',
    example: { command: 'npx @klarlabs-studio/tokenops checkup', result: 'A week of agent work in one read. No setup.' },
    next: { label: 'Read the TokenOps docs', href: 'https://klarlabs-studio.github.io/tokenops/' },
    overview: '/products/tokenops/',
    logo: '/logos/tokenops.svg',
    accent: '#C6F432',
  },
  {
    name: 'Vee',
    job: 'verify',
    outcome:
      'Verify code changes before shipping: review a change with the reviewers you configure, then decide with a deterministic local quality gate.',
    maturity: 'Early · v0.1',
    example: { command: 'vee review --base main', result: 'A saved review and a gate decision, stored in the repository.' },
    next: { label: 'Install Vee from GitHub', href: gh('vee') },
    overview: '/products/vee/',
  },
  {
    name: 'Scout',
    job: 'build',
    outcome:
      'Simplify browser automation: one Go binary gives you a CLI, an MCP server for your agents and a Go library, with actions you can verify.',
    maturity: 'Stable · v1',
    example: { command: 'scout observe https://example.com', result: 'A structured snapshot of the page.' },
    next: { label: 'Get started in the Scout docs', href: 'https://klarlabs-studio.github.io/scout/' },
    overview: '/products/scout/',
    logo: '/logos/scout.webp',
    accent: '#3B82F6',
  },
];

export interface JourneyProduct {
  name: string;
  outcome: string;
  maturity: string;
  href: string;
}

export interface JourneyStage {
  id: JourneyJob;
  title: string;
  summary: string;
  products: JourneyProduct[];
}

/**
 * The developer journey organizes discovery, not a dependency graph: every
 * tool is adoptable on its own.
 */
export const journey: JourneyStage[] = [
  {
    id: 'plan',
    title: 'Plan and remember',
    summary: 'Keep coding agents on the plan, and keep what they learned.',
    products: [
      { name: 'Roady', outcome: 'A plan of record for coding agents that survives context resets.', maturity: 'Pre-1.0', href: '/products/roady/' },
      { name: 'Mnemos', outcome: 'Self-hosted, evidence-backed memory for AI agents.', maturity: 'Pre-1.0', href: '/products/mnemos/' },
    ],
  },
  {
    id: 'build',
    title: 'Build and automate',
    summary: 'Give agents dependable tools: a browser, MCP servers and a runtime.',
    products: [
      { name: 'Scout', outcome: 'Browser automation from one Go binary.', maturity: 'Stable · v1', href: '/products/scout/' },
      { name: 'MCP Go', outcome: 'A Go framework for building MCP servers.', maturity: 'Stable · v1', href: gh('mcp-go') },
      { name: 'MCP Rust', outcome: 'A Rust port of MCP Go; not yet at full feature parity.', maturity: 'Early · v0.2', href: gh('mcp-rs') },
      { name: 'Agent Go', outcome: 'A state-driven agent runtime with budgets and approvals.', maturity: 'Pre-1.0', href: gh('agent-go') },
    ],
  },
  {
    id: 'verify',
    title: 'Verify and secure',
    summary: 'Know a change is safe before it ships.',
    products: [
      { name: 'Vee', outcome: 'Local review of code changes with a deterministic gate.', maturity: 'Early · v0.1', href: '/products/vee/' },
      { name: 'Nox', outcome: 'Security scanning that understands AI applications.', maturity: 'Stable · v1', href: 'https://nox-hq.dev' },
      { name: 'Warden', outcome: 'Commit and push gates with signed provenance.', maturity: 'Pre-1.0', href: gh('warden') },
    ],
  },
  {
    id: 'operate',
    title: 'Manage and operate',
    summary: 'Keep AI spending, rollouts, incidents and signals under control.',
    products: [
      { name: 'TokenOps', outcome: 'What is left on every AI plan, and limits agents respect.', maturity: 'Pre-1.0', href: '/products/tokenops/' },
      { name: 'Vorhut', outcome: 'Incident prediction and remediation behind operator approval.', maturity: 'Design-partner pilot', href: '/products/vorhut/' },
      { name: 'RollOps', outcome: 'Rollout orchestration with agents as first-class operators.', maturity: 'Dogfooded · pre-1.0', href: gh('rollops') },
      { name: 'Chronos', outcome: 'Time-series pattern detection as structured signals.', maturity: 'Pre-1.0', href: gh('chronos') },
    ],
  },
];

export const jobTitle = (id: JourneyJob): string => journey.find((s) => s.id === id)?.title ?? id;

export interface StudioEntry {
  name: string;
  tagline: string;
  maturity: string;
  href: string;
}

/** Studio ventures: distinct audiences, their own sites and funnels. */
export const ventures: StudioEntry[] = [
  { name: 'Pet Medical', tagline: 'Calm health intelligence for your pet.', maturity: 'Beta', href: 'https://pet-medical.de' },
  { name: 'KraftSport Coach', tagline: 'Strength programming, engineered.', maturity: 'Beta', href: 'https://kraftsport-coach.de' },
  { name: 'Armada', tagline: 'Mission control for Jira at scale.', maturity: 'Live', href: 'https://armada.run' },
];

/** Labs: experiments and research, not promises of production readiness. */
export const labs: StudioEntry[] = [
  { name: 'DevAtlas', tagline: 'One place that knows every service you run.', maturity: 'In development', href: '/products/devatlas/' },
  { name: 'Nexa', tagline: 'A personal finance operating system.', maturity: 'In development', href: '/products/nexa/' },
  { name: 'Lexora', tagline: 'Regulation, operationalized.', maturity: 'In development', href: '/products/lexora/' },
];

/** Studio identity, contact and legal destinations. */
export const studio = {
  github: 'https://github.com/klarlabs-studio',
  founder: { label: 'felixgeelhaar.de', href: 'https://felixgeelhaar.de' },
  // TODO(owner): public contact or support address. Rendered only when set.
  contactEmail: undefined as string | undefined,
  // TODO(owner): Impressum and Datenschutz pages are required for a German
  // site and do not exist yet. Each link renders only once its URL is set.
  legal: [
    { label: 'Impressum', href: undefined as string | undefined },
    { label: 'Privacy', href: undefined as string | undefined },
  ],
};

/**
 * The journey product an article's call to action points at, matched by its
 * GitHub repository name, e.g. github.com/klarlabs-studio/roady → Roady.
 */
export const productForRepo = (href: string | undefined): JourneyProduct | undefined => {
  const repo = href?.match(/github\.com\/[^/]+\/([^/?#]+)/)?.[1]?.toLowerCase();
  if (!repo) return undefined;
  return journey.flatMap((s) => s.products).find((p) => p.name.toLowerCase() === repo);
};
