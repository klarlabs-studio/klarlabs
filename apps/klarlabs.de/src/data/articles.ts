export type ArticleBlock =
  | { type: 'p'; text: string }
  | { type: 'image'; src: string; alt: string; width: number; height: number; caption?: string; mobileSrc?: string; mobileWidth?: number; mobileHeight?: number; zoom?: boolean }
  | { type: 'link'; text: string; href: string; label: string }
  | { type: 'h'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'stats'; stats: ArticleStat[] }
  | { type: 'code'; code: string; lang?: string; caption?: string; href?: string; hrefLabel?: string }
  /** A chart rendered by tokenops (`tokenops fmt analyze --svg` / `spend --svg`), embedded verbatim. cmd is the exact command that produced it. */
  | {
      type: 'svg';
      id: 'composition' | 'reads' | 'ratio' | 'fmt-roi' | 'tokens-over-time' | 'composition-over-time';
      cmd: string;
      caption?: string;
    }
  /** A hand-authored conceptual diagram (inline SVG, no command line). */
  | { type: 'diagram'; id: 'store-vs-memory' | 'trust-salience' | 'brain-mechanisms' | 'circadian-dissonance'; caption?: string };

export interface ArticleStat {
  value: string;
  label: string;
}

export interface ArticleCta {
  heading: string;
  body: string;
  href: string;
  label: string;
}

export interface Article {
  slug: string;
  title: string;
  dek: string;
  date: string; // ISO
  readingMinutes: number;
  author: string;
  accent: string;
  tags: string[];
  blocks: ArticleBlock[];
  cta?: ArticleCta;
}

/**
 * Klarlabs writing — engineering notes.
 */
export const articles: Article[] = [
  {
    "slug": "building-a-software-factory",
    "title": "What is a software factory?",
    "dek": "Why I’m building a human-led delivery system at Klarlabs, from intent to running software. The story begins with a single security inspection station.",
    "date": "2026-12-29",
    "readingMinutes": 5,
    "author": "Felix Geelhaar",
    "accent": "#72E4F6",
    "tags": [
      "Software Factory",
      "AI",
      "Engineering"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "A software factory is a system that turns an idea, a customer problem or an incident into running software through a repeatable, evidence-backed process. It covers the whole lifecycle: deciding what matters, making a change, verifying it, releasing it, operating it and learning from what happens afterwards."
      },
      {
        "type": "p",
        "text": "AI agents change how much of that work can be done by software. What they don't change is the responsibility for the result. Someone still needs to decide what is worth building, what risks are acceptable and whether the software is ready for users. At Klarlabs, I am building a factory around that responsibility."
      },
      {
        "type": "h",
        "text": "Why a factory, not just an agent?"
      },
      {
        "type": "p",
        "text": "Give a capable coding agent a well-defined problem and it can produce a substantial change quickly. That is useful. But producing a change is only one part of delivery. Did it solve the right problem? Does it introduce a security issue? Can we build the same artifact again? Is the release the version we actually checked? And when it reaches production, can we see what happened?"
      },
      {
        "type": "p",
        "text": "The difference is easy to miss when you measure activity instead of outcomes. A September 2026 revision of an NBER working paper estimated cumulative gains associated with autonomous coding-agent adoption of about 240% in commits but only 30% in releases in a matched study of more than 500,000 GitHub developers. Those are different outcomes measured against their own baselines, not a conversion rate. It does not prove what is happening inside Klarlabs, but it illustrates why faster coding alone is not the goal."
      },
      {
        "type": "link",
        "text": "Research reference (working paper, revised September 2026)",
        "href": "https://www.nber.org/papers/w35275",
        "label": "Writing Code vs. Shipping Code"
      },
      {
        "type": "h",
        "text": "The loop I want to build"
      },
      {
        "type": "p",
        "text": "I think of the factory as a loop rather than an assembly line that ends at a pull request."
      },
      {
        "type": "list",
        "items": [
          "Intent. A person decides the problem to solve, the desired outcome and the constraints. The work has a clear place to start.",
          "Implement. An agent or a person implements a small, well-scoped change and records what was done.",
          "Assurance. Independent reviews, security checks and deterministic tests establish what we know about the change. Failure is a result, not an instruction to find a way around the check.",
          "Release. We build an identifiable artifact, establish its provenance, decide whether to release it and deploy the approved version.",
          "Operate and learn. We observe the running software, respond to regressions and use that evidence to improve the next change."
        ]
      },
      {
        "type": "p",
        "text": "The goal is that the output of one part becomes usable evidence for the next. An agent should not be the only judge of its own work, a passing test should refer to a particular revision, and a release decision should be traceable to the artifact that will run. A person remains responsible for intent and final release authority."
      },
      {
        "type": "p",
        "text": "The manufacturing metaphor has limits. Software is not a set of identical widgets, and solving unfamiliar problems is not something I want to reduce to a conveyor belt. I want to standardize the repeatable work around discovery, judgment and creativity, without pretending that those things can all be automated."
      },
      {
        "type": "h",
        "text": "How mine began"
      },
      {
        "type": "p",
        "text": "My factory did not start with a grand architecture. I was the manual guard for security review. As I worked with agent-written code, I started learning about code review, software security and software bills of materials (SBOMs). I needed to understand what had changed, what dependencies the code introduced and whether I could trust the resulting release. I could review everything myself, but that approach would eventually make me the bottleneck."
      },
      {
        "type": "p",
        "text": "My first focus was Nox. I wanted security checks to be part of the development workflow rather than a manual inspection at the end. Nox helps inspect changes and their dependencies for security problems. That gives people and agents something concrete to review; it does not prove that every vulnerability has been found."
      },
      {
        "type": "link",
        "text": "Public repository",
        "href": "https://github.com/Nox-HQ/nox",
        "label": "Nox on GitHub"
      },
      {
        "type": "p",
        "text": "Security was the first problem I tried to solve, not the last. As I kept building, other questions surfaced: how to know a change is ready for release, how to make testing reliable and early, how to identify what a package actually contains, and how to coordinate more than one agent. Each question led to another part of the factory."
      },
      {
        "type": "h",
        "text": "What success looks like"
      },
      {
        "type": "p",
        "text": "I am not trying to maximize the number of agents running at once, the number of commits they create or the number of tools in the system. I want to finish useful, reliable work faster. That means observing the entire journey: time from intent to release, time spent waiting, defects that escape verification, repairs after release, and the cost of getting a useful result."
      },
      {
        "type": "p",
        "text": "The factory is still taking shape. Some systems are in everyday use, some are only partly connected, and some are being built. We do not yet have one complete evidence record from the original request to the running release. The open-source tools and deployed applications do not all use the same release path; some are built through GitHub Actions. Operational lessons still need a person to turn them into planned work. I want to make those limitations visible rather than market a finished machine that does not exist."
      },
      {
        "type": "h",
        "text": "One factory, one component at a time"
      },
      {
        "type": "p",
        "text": "Over this series, I will reveal the parts of the Klarlabs factory one by one. For each, I want to share the problem that motivated it, the design decisions, what broke, what the evidence says and what remains unresolved. The illustration at the end of each article will build up the same factory as the story progresses. Today, the first station is Nox, the security inspection station."
      },
      {
        "type": "p",
        "text": "The next article starts with the question I faced after security review: how do I know that the software is ready to release, and how do I explain to customers what has changed?"
      },
      {
        "type": "image",
        "src": "/writing/factory/Klarlabs-Factory-Reveal-01.png",
        "alt": "Horizontal factory delivery flow from human intent through intake, orchestration, source assurance, artifact build, registry, deployment and operation. Nox is the first named component in source assurance; all other products are sealed. The release tag lane is separate from optional release governance. Dashed paths show manual handoffs and learning; smaller support cards distinguish observed use, on-demand use and planned capabilities.",
        "width": 3200,
        "height": 1690,
        "caption": "Factory field notes · Reveal 01: Nox, the security inspection station. Follow the production line from intent to running software. Source proof precedes published artifact builds where configured. An approved tag can select a release build; publishing an artifact and approving its deployment are separate decisions. The dashed return path shows where operational lessons should feed future decisions; that handoff is still manual. The colors mark editorial reveals, not deployment status. On small screens, the figure shows the assurance station; open the full map to explore the whole factory.",
        "mobileSrc": "/writing/factory/Klarlabs-Factory-Reveal-01-Mobile.png",
        "mobileWidth": 1080,
        "mobileHeight": 1120,
        "zoom": true
      }
    ]
  },
  {
    slug: 'one-belief-one-trust',
    title: 'One belief, one trust',
    dek: 'For the first time in a while, the latest Mnemos release adds no new cognitive feature. Instead we measured what a million beliefs costs, found one belief carrying three different trust values at once, and caught consolidation merging a contradiction out of existence. This is what we fixed, the fix we had to throw away, and why a system that reasons about evidence has to be held to its own standard.',
    date: '2026-10-08',
    readingMinutes: 10,
    author: 'Felix Geelhaar',
    accent: '#E11D48',
    tags: ['AI', 'Memory', 'Measurement', 'Engineering'],
    blocks: [
      { type: 'p', text: 'Mnemos has grown fast. It started as a small evidence layer — extract claims from text, link each one to its source, surface contradictions instead of silently overwriting them. Since then it has picked up a sleep cycle, forgetting, salience, outcome credit, health vitals, and a long tail of cognitive processes. Each arrived with tests. But each was also another place where the system could quietly disagree with itself: one Go library, a CLI, REST, gRPC, MCP over two transports, and five storage backends, all claiming to describe the same brain.' },
      { type: 'p', text: 'So we stopped adding and started consolidating. The rule for the whole program was simple and a little uncomfortable: no change lands without saying what the brain did before, what it does after, and how we know the difference is an improvement rather than just a difference. This piece is about what that rule turned up.' },

      { type: 'h', text: 'First, measure what a big brain costs' },
      { type: 'p', text: 'You cannot tell whether a system got better if you never wrote down how it behaved. We had good tests for correctness and almost no record of cost. So the first thing we built was a harness that generates a synthetic brain — beliefs, episodes, evidence links, associations — as a pure function of a size, a seed, and a shape. The same parameters produce the identical brain on any machine, so a number taken today can be regenerated at any later commit and the difference blamed on the code, not the data. Besides a uniform brain it builds the pathological ones: a few beliefs with enormous fan-in, dense contradiction clusters, a vocabulary so small that everything overlaps, evidence piled onto a handful of beliefs, and a brain where most knowledge is years past its freshness.' },
      { type: 'code', lang: 'bash', caption: 'Deterministic: the same flags rebuild the same brain at any commit, so a regression is attributable.', code: 'go run ./tools/scalebench -beliefs 1000000 -json base-1m.json\ngo run ./tools/scalebench -beliefs 100000 -shape hub' },
      { type: 'p', text: 'Then we ran it at ten thousand, a hundred thousand, and a million beliefs. The headline is reassuring and sobering in equal parts: every operation completed at a million beliefs. None of them was fast.' },
      {
        type: 'stats',
        stats: [
          { value: '18.8 s', label: 'one Remember (a single write) at 1M beliefs — 0.28 s at 10k' },
          { value: '12.8 s', label: 'a full brain-health check at 1M' },
          { value: '2.7 s', label: 'p95 recall at 1M, cold' },
          { value: '4.1 GiB', label: 'peak heap for a 1M-belief brain' },
        ],
      },
      { type: 'p', text: 'The write path breaks first. Each new belief is compared against existing knowledge to find support and contradiction, and that comparison grows with the brain: the comparison alone takes about a second at fifty thousand beliefs, and a whole write takes nineteen at a million. Health and knowledge-gap reports are full scans. None of that is news you want, but all of it is now a number with a commit next to it, which is the only way the scale work that follows can claim to have helped.' },

      { type: 'h', text: 'One belief, three trust values' },
      { type: 'p', text: 'Trust is the most important number Mnemos computes. It is what recall filters on, what forgetting reads, what the health check counts, what an agent sees next to every answer. It is meant to answer one plain question: given the evidence, how much should I rely on this belief right now? When we traced every place that computed it, we found three different answers to that question for the same belief at the same instant.' },
      { type: 'p', text: 'Take a volatile belief — something about what is currently deployed, which Mnemos rightly gives a short fourteen-day freshness. Confidence 0.9, one supporting episode, thirty days old. The stored trust said 0.645, because it decayed on a global ninety-day clock and ignored the belief’s own. Recall re-scored it on the fly with a different recency curve and reported about 0.56. The health check and the gate that decides what floats up to shared knowledge used the belief’s own clock and saw 0.27. Three subsystems, three numbers, and consequences that do not add up: the belief was counted in neither the low-trust vital nor the decay vital, because each looked at a different number.' },
      { type: 'quote', text: 'The root cause was not a formula. It was a function signature. The storage layer scored trust with a callback that took confidence, an evidence count, and a timestamp — and had no room for a belief’s own decay rate, its confirmations, or its credit. So the stored value could not honour them, and every subsystem that needed them computed a private variant instead.' },
      { type: 'p', text: 'The fix is one function, trust.At, that takes everything trust is made of and an instant, and returns the trust. Every writer uses it; every reader reads its stored output. For a belief with no decay rate of its own, no confirmation, and no credit, it returns exactly what the old formula did — a test pins that — so only beliefs carrying one of the new inputs can move.' },
      { type: 'code', lang: 'text', caption: 'The canonical trust model (ADR 0026). τ is the belief’s own time constant; credit is what outcomes have taught it.', code: 'trust     = clamp01(base + credit)\nbase      = confidence × (1 + 0.2·ln n) × freshness\nfreshness = max(0.3, exp(−d / τ))\nd         = days since max(newest evidence, last confirmation)\ncredit    = outcome credit, capped at ±0.30' },
      { type: 'p', text: 'Two details in that block were bugs before they were decisions. Outcome credit — the brain learning that a belief behind a good or bad decision deserves more or less trust — used to be written straight into the stored score, where the very next write touching that belief erased it. It is now stored on its own and added back on every recompute. And the parameter everyone called a half-life never was one: at its own value the freshness factor sits at thirty-seven percent, not fifty. We kept the arithmetic, so nothing reranks, and stopped calling it something it is not.' },

      { type: 'h', text: 'The fix we threw away' },
      { type: 'p', text: 'The first version of trust.At used the belief’s last-verified time as a freshness signal. It is intuitive: if someone re-confirmed a belief yesterday, it should not be penalised for old evidence. Every unit test agreed. Then we ran the brain benchmark — a paired experiment that seeds identical brains, runs consolidation on one, and compares — and one scenario went quietly wrong. On the current release, consolidation retires four stale beliefs that a newer fact has superseded, and the outdated answer stops being recalled. With the new trust model it retired none of them, and the outdated answer kept coming back.' },
      { type: 'p', text: 'The cause took one experiment to confirm. Last-verified is not only written when a person verifies a belief. The nightly replay writes it — rehearsing a belief keeps it fresh against forgetting — and so does recall when reconsolidation is switched on. So using it as a trust input meant a belief became more trusted simply by being rehearsed or remembered, which made it more likely to be recalled, which made it more trusted. Stale knowledge that keeps getting recalled would never decay. Remove that one input and the benchmark matched the old release exactly.' },
      { type: 'quote', text: 'A belief must not become more trustworthy because it was remembered. Retrieval is not evidence.' },
      { type: 'p', text: 'So confirmation got its own field, last-confirmed, with exactly two writers: an explicit verify, and an observed outcome that validated the belief. Replay and recall keep touching last-verified, which still drives what it always drove — liveness and replay order — and can no longer touch trust. Every unit test had been green throughout. Only the experiment that compares whole brains could see the loop.' },

      { type: 'h', text: 'What it does to a real brain' },
      { type: 'p', text: 'We ran the old and new models side by side over a real working brain — read-only, nothing written — and compared every live belief. This is the number the rule exists for: not whether the new model is elegant, but what it changes.' },
      {
        type: 'stats',
        stats: [
          { value: '210,361', label: 'live beliefs compared, old model against new' },
          { value: '4.9%', label: 'moved — exactly the volatile beliefs, all downward' },
          { value: '95.1%', label: 'bit-for-bit unchanged' },
          { value: '0.39% → 5.2%', label: 'share below the low-trust floor; the warning line is 30%' },
        ],
      },
      { type: 'p', text: 'Ten thousand beliefs about mutable state — what is installed, running, deployed — had been holding ninety-day trust they never deserved, and now decay on the clock they were given at ingest. Nothing else moved. Nothing is forgotten as a result, because forgetting by trust is not part of the default sleep. That is what a consolidation change should look like: a large correction, precisely where the inconsistency was, and nowhere else.' },

      { type: 'h', text: 'Consolidation was merging contradictions away' },
      { type: 'p', text: 'The second finding was worse, because it ran every night. Part of the sleep pass merges near-duplicate beliefs: when two beliefs embed almost identically, the weaker folds into the stronger and its evidence moves across. That is the right thing for paraphrases. But the merge only asked whether two beliefs were about the same thing — never whether they agreed. Two beliefs connected by a recorded contradiction could be fused into one, carrying both sides’ evidence, with the contradiction edge between them dropped as a self-loop. A statement and its negation, the same rule for two different services, a decision and a fact with the same wording, even beliefs the brain had already retired — all were eligible. And merges chained: if A resembled B and B resembled C, A and C merged even when they did not resemble each other at all.' },
      { type: 'p', text: 'The benchmark showed it happening on every run of the current release: a scenario that starts with three recorded contradictions ends consolidation with two. The fix keeps merging what is genuinely redundant and refuses everything else — never across a contradiction, a negation, a scope, a type, or a retired belief, and only when every member of a cluster is a near-duplicate of every other. The same scenario now keeps all three contradictions, merges one cluster instead of two, and its verdict improves from mixed to improved.' },
      { type: 'p', text: 'For a system whose whole premise is that contradictions are first-class state, consolidation deleting them was the most important bug in this program. It is also the one no test caught, because each individual merge looked reasonable.' },

      { type: 'h', text: 'The smaller things an audit turns up' },
      { type: 'p', text: 'Most of what a consolidation finds is not dramatic. It is the accumulated distance between what a system says and what it does. A sample:' },
      { type: 'list', items: [
        'Deleting one episode deleted every belief it supported — even a belief four other episodes still backed. It now removes only that link and rescores what is left.',
        'The dissonance vital divided live contradictions by every belief ever stored, including retired ones, so pruning bad beliefs made the brain look calmer without changing a single live conflict.',
        'An empty brain reported its prediction-error vital as perfectly healthy, against the system’s own rule that what is not measured is unknown, not zero.',
        'The context block an agent receives listed narration and already-forgotten beliefs that recall deliberately hides.',
        'The documentation told Go users to import an internal package that only compiles inside the repository. Every Go example in the docs is now compiled on every CI run from a module outside the repository.',
        'One storage backend reset a belief’s verification whenever it was re-ingested; the others never did.',
        'The brain benchmark itself turned out not to be deterministic across runs. We found that because we ran every comparison three times.',
      ]},

      { type: 'h', text: 'Distrust the instrument, again' },
      { type: 'p', text: 'The last piece we wrote about Mnemos ended on a line we keep coming back to: health is a practice of distrusting your instruments until they earn it. This program was that practice applied to the whole system. The trust model was an instrument that gave three readings. The merge was an instrument that measured similarity and was read as agreement. The benchmark was an instrument that turned out to wobble. And the fix we were proudest of was the one a whole-brain experiment made us throw away.' },
      { type: 'p', text: 'That work shipped in the same release. Stored trust is now an explicitly versioned cache, and an existing brain is backfilled in verified batches: fifteen seconds for the 235,000 beliefs of a real one. Every capability has a machine-checked contract across the library, REST, gRPC, and MCP, so a renamed operation cannot silently disappear from one of them. And the online operations have explicit computation budgets, so a million beliefs costs something we chose rather than something we discovered. At a million beliefs a write now takes 0.3 seconds instead of nineteen and a health check 2.6 instead of thirteen, and every release is measured against ceilings for both. None of it is a new cognitive feature. All of it is what lets the next one be trusted.' },
    ],
    cta: {
      heading: 'Mnemos is open source',
      body: 'MIT-licensed, a single Go binary, local-first. The trust model, the consolidation guards, and the scale harness described here are all in the repository, with the measurements that justified them.',
      href: 'https://github.com/klarlabs-studio/mnemos',
      label: 'Explore Mnemos on GitHub',
    },
  },
  {
    "slug": "the-check-that-said-no",
    "title": "The check that said no",
    "dek": "We spent a day fixing the same bug six times across our own estate: a check that reports green while measuring nothing. Then Warden caught us doing it too — and refused the commit. That refusal is the product.",
    "date": "2026-08-02",
    "readingMinutes": 7,
    "author": "Felix Geelhaar",
    "accent": "#0EA5E9",
    "tags": [
      "Developer Tools",
      "Provenance",
      "CI/CD",
      "Supply Chain"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "Green is the most expensive colour in software. Not because passing checks are bad, but because “passing” and “ran at all” look identical from the outside, and almost nothing distinguishes them for you."
      },
      {
        "type": "p",
        "text": "We know this because we went looking. Over a single day we audited our own estate — two GitHub organisations, seventy-odd repositories, every workflow we rely on. We found the same defect six separate times."
      },
      {
        "type": "h",
        "text": "Six shapes of the same bug"
      },
      {
        "type": "list",
        "items": [
          "A `|| true` on an auto-merge call. Thirty-nine security remediation PRs had been sitting unmerged — thirty-five of them had never had auto-merge enabled at all. The command failed every week for weeks and reported success every time.",
          "A capability lost at a wrapper. A coverage warning type-asserted for an interface; the object underneath implemented it, the decorator around it did not. The warning reported nothing and looked exactly like having nothing to report.",
          "Enrichments computed and discarded. Two security plugins produced 71 annotations per scan. No reporter serialised them. Every one was thrown away before reaching the artefact anyone reads.",
          "A gate whose baseline matched zero findings — so it evaluated nothing, while passing.",
          "A provenance check that was a reporter, not a gate. It could not fail.",
          "A benchmark corrupted by a stray file. A leftover scan output in a test corpus silently moved a precision score from 1.000 to 0.902."
        ]
      },
      {
        "type": "p",
        "text": "Not one of these announced itself. Every one of them was, on the dashboard, indistinguishable from working."
      },
      {
        "type": "h",
        "text": "Then it happened to us"
      },
      {
        "type": "p",
        "text": "Midway through the same day, we merged a pull request whose security check was red, on the assumption that the failure was stale. It was not. A high-severity CVE sat on a main branch until we noticed and fixed it forward."
      },
      {
        "type": "p",
        "text": "The contributing mistake is almost funny. The shell command that was supposed to push the fix ended in `; echo pushed` — which prints unconditionally, whether the push succeeded or not. We had spent the morning removing exactly that pattern from other people's workflows, and then wrote it ourselves."
      },
      {
        "type": "quote",
        "text": "Every failure we found that day was a step whose failure was swallowed. Including ours."
      },
      {
        "type": "h",
        "text": "What Warden did about it"
      },
      {
        "type": "p",
        "text": "Later that day we prepared a release commit for Warden itself, from a fresh clone. Seven checks passed. Warden's own gate refused it."
      },
      {
        "type": "p",
        "text": "Not because the change was wrong — the diff was fine. Because the commit carried no evidence that anything had been checked. Warden could not distinguish “the tests were run” from “someone says the tests were run,” so it declined to accept the second one. It was right to."
      },
      {
        "type": "p",
        "text": "Committing through the gate produced this:"
      },
      {
        "type": "code",
        "lang": "text",
        "code": "steps_run: [credentials, rebase, lint, security-scan, test]\nevidence_chain_root: e5d43302…\nevidence:\n  credentials.pass    → hash e5d43302…\n  rebase.pass         → prev e5d43302…\n  lint.pass           → prev 17415f4f…\n  security-scan.pass  → prev e631cd9a…\n  test.pass           → prev db65895a…\n  push.pass           → prev 70ae8484…",
        "caption": "A Warden provenance note. Each link carries the previous hash — a chain you can walk, not a claim you have to trust."
      },
      {
        "type": "p",
        "text": "That is the whole idea. Warden does not tell you the checks passed. It hands you something you can verify independently, signed by a key your forge already knows."
      },
      {
        "type": "h",
        "text": "The distinction it refuses to collapse"
      },
      {
        "type": "p",
        "text": "Warden 0.24 added `attest-external`: record an existing CI run as a commit's attestation, instead of re-running the same checks on the same tree. Useful — CI already did the work; paying for it twice is waste."
      },
      {
        "type": "p",
        "text": "The obvious design was a flag: `warden run --attest-external`. We deliberately built a separate command instead. `run` means “run the pipeline.” A flag on it meaning “run nothing” would put a strong claim and a weak one on the same code path, where they could be confused. Keeping them impossible to confuse is the design."
      },
      {
        "type": "p",
        "text": "The same instinct governs what it will copy. Warden takes the run id, the attempt, the repository, the URL — facts the platform states about itself. But `--checks` is required and never inferred, because what passed is a claim about work Warden did not do. It will not manufacture that on your behalf."
      },
      {
        "type": "stats",
        "stats": [
          {
            "value": "39 → 0",
            "label": "security PRs unblocked across the estate"
          },
          {
            "value": "6",
            "label": "distinct checks found reporting green while measuring nothing"
          },
          {
            "value": "81–94%",
            "label": "Warden's own test coverage, all nine domains passing"
          },
          {
            "value": "0",
            "label": "unattested commits Warden will accept, including ours"
          }
        ]
      },
      {
        "type": "h",
        "text": "Why this matters more with agents in the loop"
      },
      {
        "type": "p",
        "text": "Most of the work described here was done by an AI agent, at speed, across dozens of repositories. That is the point, and also the risk. An agent can fix thirty-nine things before lunch. It can also assert something plausible and wrong with total fluency — as ours did, twice, in the same day."
      },
      {
        "type": "p",
        "text": "The answer is not to trust the agent more or less. It is to make the difference between “verified” and “claimed” mechanically visible, so it does not depend on anyone's judgement in the moment. Warden gates `git commit` and `git push` themselves — native git, no bot, no forge integration required — and records what actually ran."
      },
      {
        "type": "p",
        "text": "Three questions, answerable after the fact, about any commit in your history: what produced it, human or which agent. Was it actually checked, and by which policy. Can you trust that answer — signed by an identity your forge already recognises."
      },
      {
        "type": "h",
        "text": "The test of a guarantee"
      },
      {
        "type": "p",
        "text": "A gate that only ever stops other people is decoration. The test is whether it stops you, on a day you are in a hurry, on your own repository, when you are certain you are right."
      },
      {
        "type": "p",
        "text": "Ours did. That is the only evidence we have worth offering."
      }
    ],
    "cta": {
      "heading": "Make green mean something",
      "body": "Warden is open source. It gates git commit and push directly, records a verifiable evidence chain for every commit, and refuses assertions it cannot back — including its own author's.",
      "href": "https://github.com/klarlabs-studio/warden",
      "label": "Warden on GitHub"
    }
  },
  {
    "slug": "the-drift-nobody-checks-for",
    "title": "The drift nobody checks for",
    "dek": "Roady v0.16 learned to catch a plan the repository has quietly moved past — the way planning actually goes stale. We ran it on ourselves first. It found 89 days of drift in under a second, and the thread we pulled produced five releases in a day.",
    "date": "2026-08-01",
    "readingMinutes": 7,
    "author": "Felix Geelhaar",
    "accent": "#7C3AED",
    "tags": [
      "AI",
      "Developer Tools",
      "Auditing",
      "Release"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "Roady is the plan-of-record for AI coding agents: spec, plan, and drift detection that survive a context reset. This week it learned to catch a kind of drift that nothing else looks for — a plan the repository has quietly moved past — and we pointed it at ourselves first. It found a three-month-old plan in under a second, and pulling that thread produced five releases in a day."
      },
      {
        "type": "h",
        "text": "The drift nobody checks for"
      },
      {
        "type": "p",
        "text": "Drift detection usually means comparing a specification to a plan, or a plan to the code. Roady already did all three. But every one of those checks compares planning artifacts against each other, and there is a failure mode underneath them: a plan nobody edits stays perfectly consistent with itself forever, however far the work moves on."
      },
      {
        "type": "p",
        "text": "That is the most common way planning goes stale in practice. Not contradiction — abandonment. Nobody writes a wrong plan; they stop updating a right one."
      },
      {
        "type": "p",
        "text": "Roady v0.16 detects it. It judges by commit volume rather than file timestamps, because a fresh clone rewrites modification times and would flag every checkout. It excludes commits that touch the planning directory, so a project cannot look current by editing only its own bookkeeping. And it is deliberately quiet where the signal is weak: a repository nobody is committing to is not stale, and where git is unavailable it says nothing rather than guessing."
      },
      {
        "type": "code",
        "lang": "text",
        "code": "$ roady drift detect\n\n[high] (plan/STALE) The plan has not changed in 89 days while 56 commits landed.\n  Hint: Re-run 'roady spec analyze' and 'roady plan generate' to bring the plan\n  back to what is actually being built, or archive it if the work is finished.",
        "caption": "The first thing it found was ours."
      },
      {
        "type": "stats",
        "stats": [
          {
            "value": "89",
            "label": "days of drift found on the first run"
          },
          {
            "value": "55",
            "label": "commits the plan had never seen"
          },
          {
            "value": "7",
            "label": "releases it was behind"
          },
          {
            "value": "<1s",
            "label": "to detect it"
          }
        ]
      },
      {
        "type": "p",
        "text": "Every conventional check had been green the whole time, and correctly so — the artifacts genuinely agreed with each other. The new one asks a different question, and that is exactly the point: it catches what agreement cannot."
      },
      {
        "type": "h",
        "text": "Following the thread"
      },
      {
        "type": "p",
        "text": "Acting on the finding meant refreshing the plan, which meant writing to the audit log — and Roady verifies that log on the way through. Every state change lands in a hash-chained journal, so altering or removing an entry breaks the chain. Verification surfaced 105 entries it could not vouch for."
      },
      {
        "type": "p",
        "text": "None were tampering. Three unrelated causes, all previously indistinguishable because they surfaced as the same sentence:"
      },
      {
        "type": "list",
        "items": [
          "Two writers were hashing different fields, so entries carrying an aggregate identifier were checked against the wrong scheme.",
          "A release script had been appending entries directly, outside the chain — technically unverifiable rather than technically wrong.",
          "A hash-algorithm improvement months earlier meant 73 older entries no longer reproduced their digest. The entries were untouched; the algorithm had moved."
        ]
      },
      {
        "type": "p",
        "text": "v0.16 reports the three separately, which is the substantive change. A verifier that answers “possible tampering” to every question is one nobody reads. Entries now carry the algorithm that produced them, so any future change is recognisable as a version difference rather than an alarm."
      },
      {
        "type": "quote",
        "text": "The most useful thing a verifier can do is tell you which kind of problem you have."
      },
      {
        "type": "p",
        "text": "We also left something deliberately unfixed. Those 73 entries stay unverifiable, and the documentation says so. Re-hashing them would make the log verify perfectly while destroying the single property it exists to provide — a past that cannot be rewritten. A tool that reports a clean bill of health it has not earned is worth less than one that names its own limits."
      },
      {
        "type": "h",
        "text": "What shipped"
      },
      {
        "type": "p",
        "text": "Five releases in a day, each smoke-tested against the published archive:"
      },
      {
        "type": "list",
        "items": [
          "Staleness drift detection, with severity scaled to how far behind the plan has fallen.",
          "Audit verification that distinguishes an altered entry, an unchained entry, and an algorithm change — and versioned hashes so the distinction holds in future.",
          "roady_audit_trail over MCP: an agent can now ask which agent worked on a task and what evidence backs it, with chain verification, instead of shelling out.",
          "Roady stopped calling language models entirely. It assembles the context a model needs and hands it to the agent that already has one — no second key, no second bill, no second opinion competing with the one that has the task in view.",
          "Bidirectional tracker sync — Linear, Jira, GitHub, Trello, Asana, Notion — with status and priority flowing both ways, and stakeholder progress reports as a self-contained document rather than a dashboard to host."
        ]
      },
      {
        "type": "stats",
        "stats": [
          {
            "value": "5",
            "label": "releases shipped in a day"
          },
          {
            "value": "0",
            "label": "API keys Roady now requires"
          },
          {
            "value": "54",
            "label": "MCP tools, every one annotated"
          },
          {
            "value": "3.1.0",
            "label": "MCP schema version"
          }
        ]
      },
      {
        "type": "h",
        "text": "Why we ran it on ourselves first"
      },
      {
        "type": "p",
        "text": "A build passing, a linter clean, and coverage holding its thresholds all confirm that a system agrees with itself. None of them confirm it is right about the world. The only check that does is using the thing for real and reading what it says."
      },
      {
        "type": "p",
        "text": "Roady found a stale plan, an audit log with unexplained entries, and a handful of smaller things behind them — in its own repository, on the first run, in under a second. Then we fixed them and shipped. That is the whole argument for the tool, and we would rather demonstrate it than assert it."
      },
      {
        "type": "p",
        "text": "It is free, MIT, and holds no key to anything: brew install klarlabs-studio/tap/roady."
      }
    ],
    "cta": {
      "heading": "Roady",
      "body": "The plan-of-record for AI coding agents — spec, plan, and drift detection that survive context resets. File-based, git-versioned, MCP-native, and it runs no model of its own.",
      "href": "https://github.com/klarlabs-studio/roady",
      "label": "View Roady on GitHub"
    }
  },
  {
    slug: 'is-the-brain-healthy',
    title: 'Is the brain healthy?',
    dek: 'Most memory for AI is a database with an embedding index. Mnemos is a brain: it consolidates while you are away, forgets what stopped mattering, and takes its own vital signs. This is how it measures the health of what it believes \u2014 five cognitive vitals, one verdict \u2014 and what running one in production taught us about counting the right thing.',
    date: '2026-07-22',
    readingMinutes: 15,
    author: 'Felix Geelhaar',
    accent: '#E11D48',
    tags: ['AI', 'Memory', 'Measurement', 'Engineering'],
    blocks: [
      { type: 'p', text: 'A health check on an ordinary service asks one question: is it up? Return a 200 and you are healthy. That question is meaningless for a memory system. A brain can answer every request, on time, while quietly believing things that are stale, contradictory, or never happened. Its failures are not crashes — they are wrong beliefs held with confidence. So the interesting question is not "is it running" but "is what it knows any good," and that needs a different kind of check.' },
      { type: 'p', text: 'An earlier note described building the cognitive half of Mnemos — consolidation, forgetting, salience, self-correcting recall. This one is about a smaller, sharper thing: how we score a brain’s health, what the score is made of, and what we learned when we finally ran it against a real one. The honest headline is that the hardest part was not designing the vitals. It was making sure they measured the set they claimed to.' },

      { type: 'h', text: 'What a brain’s vitals actually measure' },
      { type: 'p', text: 'Mnemos frames health the way active-inference frames a mind: a healthy brain is one whose model of the world keeps its prediction error low. It is not surprised by what it later observes; its confidence matches its accuracy; it does not hold beliefs that flatly contradict each other. From that idea fall a handful of vitals, each a number in the unit interval where higher is worse, each with its own warn and critical line. One rolled-up verdict — healthy, degraded, or unhealthy — takes the worst of them, so a single sick organ is never hidden by four well ones.' },
      { type: 'list', items: [
        'Free energy — the aggregate prediction-error signal, and a pointer to which layer is most wrong. It is the headline number; the rest explain it.',
        'Calibration — expected calibration error: when the brain says it is 80% sure, is it right about 80% of the time? A brain that is confidently wrong is worse than one that is unsure.',
        'Dissonance — active, high-stakes contradictions per belief. Not every disagreement; the ones between beliefs established enough that a conflict means something has to give.',
        'Low-trust — the share of currently-valid beliefs whose trust has decayed below a floor. Trust falls as the evidence behind a belief ages without re-verification.',
        'Staleness — the share of valid beliefs not seen or re-verified within a horizon. A recency proxy for "still load-bearing, or just still present?"',
      ]},
      { type: 'p', text: 'Alongside the vitals sit three integrity checks — structural, not cognitive. Orphan beliefs: claims with zero evidence, which should not exist, because every belief in Mnemos is supposed to trace back to a source event. Dangling edges: relationships pointing at a belief that is gone. Stale expectations: predictions the brain made and never reconciled. These are the data-integrity smell tests; a single orphan is a warning, a dangling edge is an error.' },
      { type: 'diagram', id: 'brain-mechanisms', caption: 'One brain, five processes. Mnemos runs each one — and the vitals are simply the brain measuring its own \u201creflect\u201d organ.' },
      { type: 'p', text: 'That is the whole instrument. It is deliberately boring — sums and rates over the belief set, no model in the loop, cheap enough to run on a schedule. The subtlety is entirely in one phrase that appears in every vital: "currently-valid beliefs." Get the definition of that set wrong and every number is quietly off. Which, it turned out, is exactly what happened.' },

      { type: 'h', text: 'Running it turned the vitals red' },
      { type: 'p', text: 'We wired the brain into an agent’s daily loop and let it capture weeks of real work. For a long stretch capture barely ran — a couple of claims a day. Then a change landed that made it capture incrementally, throughout a session rather than only at the end, and it started working properly. "Working properly" meant absorbing the entire transcript. Intake went from around two claims a day to several thousand; on the brain we were watching, thirty-one percent of everything it knew had been created in a single working day.' },
      {
        type: 'stats',
        stats: [
          { value: '~2/day', label: 'claims captured before incremental capture worked' },
          { value: '~4,000/day', label: 'after — the same feature, now actually running' },
          { value: '31%', label: 'of the entire brain created in one working day' },
        ],
      },
      { type: 'p', text: 'Volume is not the problem; a brain is allowed to learn a lot in a day. The problem is what the volume was. We hand-labelled a sample and it came back roughly fifty-eight percent narration — not knowledge. Progress reports, status snapshots, completion announcements. "First test fails." "CI passed in 1m59s." "Merged as abc123." Every one true at the moment it was written, and none true for long. This is the exact thing the vitals are built to assume away: knowledge erodes slowly, so trust and staleness decay over a 90-day horizon. Narration does not erode — it flips, from true to false, the instant something happens. Feed a slow-decay model a stream of instant-flip beliefs and the vitals go red for a real reason and a wrong reason at once.' },

      { type: 'h', text: 'Dissonance: a conversation arguing with itself' },
      { type: 'p', text: 'The vital that flashed hardest was dissonance. Contradiction detection is one of the parts of Mnemos we are proudest of — surfacing a conflict instead of silently overwriting is the whole point of an evidence layer — so a brain full of contradictions reads as alarming, and we started pruning them. Then we stopped and measured what they actually were. Only about a fifth were genuine: two durable beliefs that truly disagreed. The rest had a narration endpoint — the beginning of a conversation lexically colliding with its end, across unrelated sessions.' },
      { type: 'quote', text: '“Both PRs are open” contradicting “PR #23 squash-merged.” “Key suspicion forming: the timeout is 90s” contradicting “Root cause confirmed: the field is unset.” A narrative that moves will always disagree with itself — its start conflicts with its finish. That is not a contradiction. It is progress.' },
      { type: 'p', text: 'Eighty percent of the "contradictions" were an intake problem wearing a detection costume. The detectors were mostly fine; you cannot prune your way out of it, because the next session just makes more. That reframed the work: the fix is not a better detector, it is teaching the brain which of its own utterances are knowledge and which are just narration passing through.' },

      { type: 'h', text: 'The check was counting the wrong set' },
      { type: 'p', text: 'Here is the humbling part, and the reason a whole section of this piece is about measurement rather than memory. Pruning never moved the dissonance number — and it was not because we pruned too little. The vitals were miscounting, in more than one way, each found only by distrusting them. Every one traces back to that innocent phrase: "currently-valid beliefs."' },
      { type: 'p', text: 'A belief in Mnemos can be retired two different ways. You can close its valid-time — forget it, so recall stops surfacing it — or you can deprecate its status — mark it stale while its valid-time stays open. Two mechanisms, one meaning: this belief is no longer current. The health code only knew about the first one. It decided "currently-valid" by valid-time alone and never looked at status. So every deprecated belief still counted as current.' },
      { type: 'p', text: 'That single blind spot surfaced twice, months apart. First in dissonance: it counted contradictions whose endpoints had been deprecated as active, high-stakes conflicts. Retiring a bad belief — the one remedy the tooling offered — moved the number by exactly zero, because the retired belief was still in the count. Two thousand of the flagged edges had an endpoint that no longer existed as a live belief.' },
      { type: 'p', text: 'Then, later and worse, in the vitals themselves. The loop that computes low-trust, staleness, and the orphan check walked every belief with an open valid-time — deprecated ones included. On a 26,000-claim brain that meant 3,379 retired beliefs were being counted as currently-valid, inflating the denominator every rate divides by. And it produced a genuinely maddening symptom: an ungrounded belief that we deprecated specifically to retire it kept raising the "orphan" integrity warning that deprecating it was supposed to clear. There was no way to clear it, because the count could not see that it was gone. The fix, both times, was one clause — a deprecated belief is not a currently-valid one — and it took the brain from degraded to healthy without touching a single piece of data.' },
      { type: 'p', text: 'The third miscount was subtler and about arithmetic. A cleanup pass reported that twenty-eight percent of the claims it examined were narration — low against every hand-count. It was dividing by every claim on its work list, including the ones it had run out of time to look at, counting the unexamined as though they had been judged fine. Over what was actually classified the rate was sixty-one percent: understated by more than half, and it was the exact quantity you would use to decide whether the pass was worth running.' },

      { type: 'h', text: 'And the threshold was never real' },
      { type: 'p', text: 'Fixing the counts moved the numbers to where they should have been all along. But there was one more layer, and it was the foundation. The lines between healthy, degraded, and unhealthy — 0.05 here, 0.40 there — were described in our own design doc as "conservative defaults," with a note that tuning them against real data was the entire purpose of a metrics journal we had built for it. We opened the journal. It was empty. Recording a health snapshot required a flag nothing ever set, so in months of use it had collected precisely zero data points.' },
      { type: 'quote', text: 'We had spent a week reading a system against a red line that was a placeholder, over a set that counted the retired as the living, calibrated on data that was never collected. The badge was real. What it meant was not.' },
      { type: 'p', text: 'So we wired the snapshot to record itself, once a day, without anyone asking. The series is short now; in a few weeks it will be long enough to replace the guessed thresholds with ones drawn from how this brain actually behaves. Only then does "degraded" become a grounded verdict rather than a conservative default. A health metric is only ever as good as the data it was tuned on — and that data is something you collect, on purpose, over time.' },

      { type: 'h', text: 'The discipline underneath: distrust your instruments' },
      { type: 'p', text: 'The measurement bugs were instances of one habit, and the habit is the transferable part. Over and over a fix started with a plausible story and a supporting number, and the honest move was to check the number before believing the story.' },
      { type: 'list', items: [
        'A detector looked broken; a sample of eight pairs "confirmed" it. Re-running over all of them showed the fault was in a different detector entirely. Eight is not a sample; it is an anecdote with error bars.',
        'A rewritten classifier prompt scored a huge jump — ninety-two percent — on the examples it was tuned against, and was indistinguishable from the original on examples it had never seen. That is not an improvement; it is overfitting with a good story attached.',
        'A classification pass reported "zero classified" with no error, which read as a broken model. It was a stale endpoint in a config pointing a cloud client at a local address; every call failed into a safe empty result, and the safety looked like output.',
      ]},
      { type: 'p', text: 'None were hard to catch, and each was cheaper to catch than the work it would have wasted. What they share is that the wrong answer arrived pre-packaged with a reason to believe it. A number that confirms your plan deserves more suspicion than one that contradicts it, not less — and a health metric is nothing but a pile of such numbers about your own system.' },

      { type: 'h', text: 'How the brain actually stays healthy: mark, don’t delete' },
      { type: 'p', text: 'Diagnosis is only half of health; the other half is what you do about it, and here Mnemos makes one load-bearing choice. Knowing most intake was narration, the tempting move is to drop it at the door. We do not. Narration is not wrong — it was true when written — and real knowledge is threaded all through it. Deleting a belief on a misclassification is an invisible loss: you never see the thing you no longer know. So instead of dropping, we mark. Each belief carries a durability — does its value outlive the conversation that produced it? Session-local beliefs stay in the store, stay queryable, and simply stop competing with knowledge: they no longer rank in recall, and they no longer generate contradictions with each other.' },
      { type: 'p', text: 'The safety property that makes this liveable is the same clause the health bugs violated, applied deliberately: unclassified is treated as durable. The entire back catalogue predates the durability field, so absence of a verdict never demotes a belief, and an unrecognised value fails toward keeping a belief in play. Every irreversible step bends toward not losing knowledge — which is exactly the guarantee a memory system exists to make.' },

      { type: 'h', text: 'Measure the model before you trust it, too' },
      { type: 'p', text: 'The classifier that decides durability is itself a measurement instrument, so it got the same treatment. A local model was reliable in one direction and a coin-flip in the other: when it called something session-local it was almost always right; when it called something durable it was right about half the time. That asymmetry is usable — we key the destructive action, suppressing a contradiction, on the reliable direction only, so a mistake leaves a belief exactly where it was.' },
      { type: 'p', text: 'A stronger, hosted model changed the economics: its session-local precision measured between ninety-two and one hundred percent on held-out samples — reliable enough to act on aggressively and safely, and that single number is what let one pass cleanly separate roughly seventeen hundred pieces of narration from knowledge. But we only trusted it because we scored it first, on examples it had never seen, more than once — having already been burned by a model that scored fifty-five percent on a run where every call had silently failed and returned nothing.' },

      { type: 'h', text: 'The brain recovers on its own now' },
      { type: 'p', text: 'A memory system that needs a human to run its maintenance is not really a brain; it is a database with good intentions. So the last piece is the one that makes the rest autonomous. Mnemos already had every organ of consolidation \u2014 dedupe, trust decay, forgetting, reinforcement, replay \u2014 but nothing ran them on a clock, so the day\u2019s narration accumulated and dissonance only ever fell when someone ran a pass by hand. A brain that consolidates only when poked has insomnia.' },
      { type: 'p', text: 'It sleeps now. Once a day, when a session opens after a long enough gap \u2014 the equivalent of waking \u2014 a detached background pass runs the full consolidation, including the classifier that separates the day\u2019s narration from its knowledge and quietly retires the contradictions between passing remarks. Off the critical path, conservative by default, and impossible to get stuck: it forgets only what an outcome refuted, and a corrupt marker fails toward sleeping rather than never sleeping again.' },
      { type: 'diagram', id: 'circadian-dissonance', caption: 'Without a sleep cycle, dissonance ratchets up and stays there. With nightly consolidation it rises through a working day and falls each night \u2014 a rhythm, not a one-way climb.' },
      { type: 'p', text: 'That turns \u201cdegraded by evening, healthy by morning\u201d from a bug into the correct shape of a brain that is used and then rests. The dissonance you see is the honest residue of a working day, and it clears while you are away.' },
      { type: 'h', text: 'What it looks like from the command line' },
      { type: 'p', text: 'None of this is a service you call or a cloud you trust. Mnemos is one Go binary, local-first, and every mechanism in this piece is a subcommand you can run against your own brain. The whole health loop is three of them.' },
      { type: 'p', text: 'The instrument itself is one command, mnemos health. It prints the five vitals, the three integrity checks, and the single rolled-up verdict — the exact numbers this piece has been about.' },
      { type: 'code', lang: 'text', caption: 'A real reading from the brain this piece is about, caught mid-afternoon: dissonance over its line, one orphan — the honest residue of a working day. The sleep pass below clears both by morning.', code: '$ mnemos health --human\n\nBrain health: degraded  (ADR 0019)\n\n  vitals\n    [ ok ]   free_energy   0.142   prediction-error aggregate; most wrong at: dissonance\n    [ ok ]   calibration   0.000   expected calibration error over 0 adjudicated belief(s)\n    [warn]   dissonance    0.142   active high-stakes contradictions per belief\n    [ ok ]   low_trust     0.000   0/24990 valid beliefs below trust 0.30\n    [ ok ]   staleness     0.000   0/24990 valid beliefs unverified in 90 days\n  integrity\n    [warn]   orphan_claims       1   currently-valid beliefs with zero evidence\n    [ ok ]   dangling_edges      0   relationships whose endpoint belief is missing\n    [ ok ]   stale_expectations  0   open predictions past their horizon (unreconciled)' },
      { type: 'p', text: 'The sleep pass is mnemos consolidate. With no flags it just dedupes and refreshes trust; the nightly form turns on the safe organs — forget only what an outcome refuted, reinforce what an outcome validated, tag salience, and clear the day’s session-noise contradictions. It is exactly the command the SessionStart hook fires unattended, once a day.' },
      { type: 'code', lang: 'bash', caption: 'The sleep pass — deterministic but for the LLM narration-clearing at the end, conservative by default, and safe to run by hand or leave to the hook.', href: 'https://github.com/klarlabs-studio/mnemos', hrefLabel: 'Mnemos on GitHub', code: 'mnemos consolidate \\\n  --forget-refuted \\\n  --reinforce-validated \\\n  --salience \\\n  --clear-session-noise' },
      { type: 'p', text: 'Because the intake filters only run going forward, a brain that predates them carries old pollution the nightly pass never revisits. A one-off, mnemos prune --narration, re-runs the current filter over everything already stored and retires what it now recognises as narration — reversibly, through the audited writer, and with a dry run first so you read the verdict before it acts.' },
      { type: 'code', lang: 'text', caption: 'Real output. Every line it flags is a status report or a “let me…” aside — true when written, worthless as a belief. Drop the flag and it deprecates them, reversibly.', code: '$ mnemos prune --narration --dry-run\n\nprunable claims: 21869 (active + contested)\nnarration/junk:  1791 (8.2%) — 1395 active, 396 contested\n  - All checks pass: `tsc --noEmit` clean, `lint` ex…\n  - Let me fix those now, starting with `field.creat…\n  - Let me verify the repo state myself first:\n  - Updating it to the real API contract:\n  … and 1787 more\n\n(dry run — nothing written; re-run without --dry-run to apply)' },
      { type: 'p', text: 'Wiring the loop into an agent is a single command: mnemos init detects the setup and installs the recall, brief, and capture hooks plus the nightly sleep. After that the brain fills, consolidates, and takes its own vitals with nobody at the keyboard.' },

      { type: 'h', text: 'So — is the brain healthy?' },
      { type: 'p', text: 'Now, yes: every vital green, the integrity checks clean, dissonance sitting just under its line. And the remaining contradictions are, for the first time, worth reading — genuine conflicts between durable beliefs, plus a smaller set where a live observation bumps into something the brain holds as settled, which is precisely the signal the vital exists to raise. What was removed was noise; what is left is a question worth a human. But the badge is the least interesting part of the answer. The number moved because we taught the check to count the right set and to tell narration from knowledge — not because the brain underneath ever changed. It was sound the whole time. It was just talking a lot, and we had built a check that could not tell the talking from the knowing.' },
      { type: 'p', text: 'A coda, in the spirit of the thing. We wrote most of this piece the day the brain first read healthy — and then, cleaning up one last stubborn orphan warning, found the second half of the deprecated-belief bug described above, still live, still miscounting the retired as the living — until the same one-clause fix, applied a second time in that same pass, cleared it. The article’s own lesson, proving itself one more time on the article’s own author. That is the nature of measuring your own system: the check is another part of the system, and it is wrong in the same quiet ways everything else is. Health is not a badge you reach. It is a practice of distrusting your instruments until they earn it.' },
    ],
    cta: {
      heading: 'Give your agents a brain, not a log',
      body: 'Mnemos is MIT-licensed, a single Go binary, and local-first \u2014 the evidence layer, the cognitive processes, the health vitals, and the nightly sleep are all in the box. Point it at your own work, then run `mnemos health` and watch what it has learned.',
      href: 'https://github.com/klarlabs-studio/mnemos',
      label: 'Explore Mnemos on GitHub',
    },
  },
  {
    slug: 'from-store-to-brain',
    title: 'From store to brain',
    dek: 'A memory library that only writes and reads is missing the interesting half. What building the other half — consolidation, forgetting, salience, self-correcting recall, and metacognition — taught us, with no language model in the loop.',
    date: '2026-07-04',
    readingMinutes: 7,
    author: 'Felix Geelhaar',
    accent: '#0891B2',
    tags: ['AI', 'Memory', 'Systems', 'Engineering'],
    blocks: [
      { type: 'p', text: 'Mnemos started as an evidence layer: typed claims, each linked back to the source event that produced it, with contradictions surfaced instead of silently overwritten. That part is useful on its own. But the longer we ran it, the more it looked like a store — something you write to and read from — and less like a memory, which is something that also changes on its own between the writes and the reads.' },
      { type: 'p', text: 'A brain does not just record and recall. While you sleep it consolidates the day into gist, forgets what did not matter, and quietly strengthens what did. At encoding it tags some things as important and lets others fade. At retrieval it notices when it comes up short and looks again. And it flags, loudly, when new evidence contradicts something you were sure of. We spent a stretch building those processes into Mnemos. Here is what we learned — including the parts we got wrong first.' },
      { type: 'diagram', id: 'store-vs-memory', caption: 'A store keeps bytes between a write and a read. A memory runs continuous processes in between — so what it recalls tomorrow depends on the work it did overnight.' },
      { type: 'h', text: 'A store is not a memory system' },
      { type: 'p', text: 'The most useful realisation came early and was slightly humbling: most of the organs of a memory system were already in the codebase, just never wired to run on their own. Trust scoring with half-life decay was there, but only computed at query time. A consolidation routine existed, but as a manual command. A bias-detection pass existed, but ran on demand. Temporal pattern detection was computed and then never read.' },
      { type: 'p', text: 'The lever, over and over, was not "build a new capability" — it was "take the capability you have and make it a process." Schedule the consolidation. Read the temporal signals into the recall path. Turn the one-shot bias check into a standing alert. If you are building a memory system, audit what you already compute and throw away before you add anything new.' },
      { type: 'h', text: 'Forgetting is reduced retrievability, not deletion' },
      { type: 'p', text: 'Forgetting sounds destructive, so it is worth being precise. In Mnemos a forgotten claim is invalidated, not erased: we close its valid-time. Recall stops surfacing it, but the claim and its full history stay in the store — a point-in-time query still shows what was once believed. Forgetting is a drop in retrievability, not a delete. Human-promoted knowledge is never forgotten at all.' },
      { type: 'p', text: 'This is also where we shipped a bug and learned something. Our first forget implementation marked claims deprecated by status. It looked right and did nothing — the forgotten claims kept showing up in recall. The reason: recall filters by valid-time, not by status. Deprecating a claim changed a field nothing downstream read. Closing its validity was what actually removed it from results.' },
      { type: 'quote', text: 'Before you build forgetting, know exactly what your retrieval path filters on. Ours filtered on valid-time; we spent an afternoon changing a field that recall never looked at.' },
      { type: 'p', text: 'The bi-temporal model — separate axes for when a fact was true and when it was recorded — is what makes forgetting safe rather than lossy. You can prune aggressively because nothing is gone; it is only no longer current.' },
      { type: 'h', text: 'Trust and importance are different axes' },
      { type: 'p', text: 'We nearly conflated two things that need to stay separate. Trust answers "is this still true?" and it decays — an unverified claim gets less trustworthy as its evidence ages. Salience answers "does this matter enough to keep, even if I rarely recall it?" and it does not decay. A Sev-1 post-mortem is important the day it is written and important a year later, regardless of how fresh the evidence is.' },
      { type: 'p', text: 'If forgetting keys only on decayed trust, you forget the consequential-but-old — exactly the memories you most want to keep. So salience is a separate, write-time score, computed from signals already on the claim: confidence, how much independent evidence corroborates it, its kind (a decision or a verified test result outweighs a passing remark), source authority. The consolidation pass protects anything sufficiently salient from being forgotten, and prunes only the mundane tail. It is the rule-based analog of the poignancy score other systems ask a language model for — and it costs nothing to compute.' },
      { type: 'diagram', id: 'trust-salience', caption: 'Trust decays with the age of the evidence; salience does not. Forgetting looks at both — so an old, unverified aside is pruned while an old, consequential decision is kept.' },
      { type: 'h', text: 'For hybrid search, fuse ranks, not scores' },
      { type: 'p', text: 'Embedding similarity has a systematic blind spot: exact tokens. A commit SHA, a service name, an error code, a flag — cosine blurs these, because they carry little semantic weight. So a query for a specific identifier can miss the one event that contains it, even with a perfectly good embedder.' },
      { type: 'p', text: 'The fix is hybrid retrieval — run a sparse full-text leg alongside the dense vector leg — but the interesting part is the fusion. The two legs produce incomparable scores: cosine distance and a full-text rank are on different scales, and normalising them is guesswork. Reciprocal Rank Fusion sidesteps this entirely by consuming only ranks.' },
      { type: 'code', code: 'score(result) = Σ  1 / (k + rank_in_leg)      # k ≈ 60, summed over the legs it appears in', caption: 'Reciprocal Rank Fusion: no score calibration, only ranks.' },
      { type: 'p', text: 'No calibration, no tuning, and a result that ranks well in both legs naturally beats one that tops a single leg. It is a two-line idea that removed a whole category of "how do we weight these" bikeshedding.' },
      { type: 'h', text: 'Self-correction has to be bounded and non-regressive' },
      { type: 'p', text: 'When a recall comes back weak — no claims, or low aggregate confidence — the obvious move is to look again: widen the search, relax a filter. But "look again" is how you build an unbounded loop that blows a latency budget, and how you accidentally return a worse answer than the one you had.' },
      { type: 'p', text: 'Two constraints kept it honest. First, bounded: exactly one corrective pass, ever — structurally, not by a timeout. One retry respects a tool-call budget without any deadline plumbing. Second, non-regressive: the corrective answer only replaces the first one if it is strictly better (more claims, or higher confidence), and it never trades a real answer for an empty one. A self-correcting step that can make things worse is a liability; make it provably unable to.' },
      { type: 'p', text: 'And relax the right filters. We widen the corpus and drop the soft trust floor, but we never touch the semantic filters — scope, visibility, point-in-time. Loosening those would return results the caller explicitly excluded, which is not recovering recall, it is answering a different question.' },
      { type: 'h', text: 'Metacognition: surface the contradictions that matter' },
      { type: 'p', text: 'Contradiction detection is table stakes; the metacognitive move is knowing which contradictions deserve a human. When new evidence contradicts a claim nobody vetted, that is ordinary churn. When it contradicts an established belief — one a human promoted, or one that earned high trust — that is the event worth attention: either a settled belief is now wrong, or the new claim is suspect. Mnemos surfaces exactly those, most-established-first.' },
      { type: 'p', text: 'Resolving one taught us the valid-time-versus-status lesson a second time. Retiring a claim means transitioning it to superseded — but that sets a lifecycle field, and our alert query filtered on valid-time, so resolving a conflict left the alert standing. The fix was to make the alert query also treat a superseded side as resolved. Same shape of bug as forgetting: a write that changes a field the read never consults does nothing you can see. It is worth writing down which field each query keys on, and checking every mutation against it.' },
      { type: 'h', text: 'The constraint that shaped all of it: no model in the loop' },
      { type: 'p', text: 'Every one of these runs with no language model. Salience is a weighting rule, not an LLM importance rating. Consolidation is embedding similarity plus deterministic merges. Contradiction detection is rule-based across polarity, numeric, entity, and temporal axes. That was a deliberate constraint, and it did more to shape the design than any feature decision.' },
      { type: 'p', text: 'Determinism means the memory layer is self-hostable, reproducible, and free to run — no per-operation billing on your own recall, no data leaving your infrastructure, no third service to be down at 3 a.m. It also forces a certain honesty: you cannot hand-wave that the model will figure out what is important. You have to say, in code, what important means. Writing those rules down turned out to be clarifying rather than limiting.' },
      { type: 'p', text: 'We leaned on neuroscience for the shape of it — complementary learning systems for the hippocampus-to-neocortex consolidation, synaptic renormalisation for the pruning of weak traces, salience gating for write-time importance, the hypercorrection effect for the intuition that high-confidence errors correct hardest — and cross-checked each against how leading agent-memory systems approach the same problems. But the implementations are boring on purpose: SQL, rank fusion, a scheduled job. A brain worth of behaviour does not require a brain worth of magic.' },
    ],
    cta: {
      heading: 'Mnemos is open source',
      body: 'MIT-licensed, a single Go binary, and it runs entirely on your infrastructure. The cognitive layer described here — consolidation, forgetting, salience, hybrid and corrective retrieval, hypercorrection — is all in the box.',
      href: 'https://github.com/klarlabs-studio/mnemos',
      label: 'View Mnemos on GitHub',
    },
  },
  {
    slug: 'the-tool-was-guessing',
    title: 'The tool was guessing',
    dek: 'We built a tool to tell an AI agent when it was about to hit its rate-limit cap. A code review found it was answering with a guess — while the real number sat unread in its own database. Here is the bug, and why it is the most dangerous kind.',
    date: '2026-07-04',
    readingMinutes: 8,
    author: 'Felix Geelhaar',
    accent: '#0D9488',
    tags: ['AI', 'Developer Tools', 'Measurement', 'Debugging'],
    blocks: [
      {
        type: 'p',
        text: 'On a flat-rate AI subscription the dollar cost is fixed, but tokens are not free — they are rate-limit headroom. Burn through the window and you hit a mid-task cutoff four hours into a refactor. So the question an agent actually wants to ask before a long task is simple: am I about to hit the cap? We built a tool to answer it. A code review found the tool was answering with a guess.',
      },
      {
        type: 'p',
        text: 'The tool is tokenops. It exposes a function the agent can call — session_budget — that returns one of four recommendations (continue, slow down, switch model, wait for the reset) plus a confidence level. The idea is that the agent checks its headroom before committing to something long. The idea was fine. The number underneath it was not.',
      },
      {
        type: 'stats',
        stats: [
          { value: '0', label: 'lines of code that read the vendor’s own usage meter' },
          { value: '5', label: 'high-signal event types the counter explicitly threw away' },
          { value: '“high”', label: 'the confidence the tool reported — on a number it guessed' },
        ],
      },
      {
        type: 'h',
        text: 'The answer it never read',
      },
      {
        type: 'p',
        text: 'To know how much of your rate-limit window you have used, you can count. How many messages have I sent in the last five hours, against the cap? That is what the tool did. But there is a far better source: the vendor tells you directly. Anthropic’s session data carries a five-hour used-percentage. Codex’s responses carry a rate-limits block. Copilot’s API returns how much quota remains. And tokenops was already ingesting every one of them into its own event store.',
      },
      {
        type: 'code',
        lang: 'json',
        code: `// the shape of a snapshot the poller writes every cycle — the vendor's own meter:
{
  "granularity":        "quota_snapshot",
  "five_hour_used_pct": "87.00",                     // ← the answer (an example reading)
  "five_hour_reset_at": "2026-06-15T18:30:00Z"       // ← and exactly when it clears
}`,
        caption: 'The number the tool needed was written to its own database every poll — and read by nothing.',
      },
      {
        type: 'p',
        text: 'And nothing read it. A search for anything consuming those percentages — outside the code that wrote them — came back empty. The tool fetched the vendor’s own answer, stored it, and then computed its recommendation from something else entirely.',
      },
      {
        type: 'code',
        lang: 'console',
        code: `$ grep -rn "five_hour_used_pct" --include=*.go
poller.go:   "five_hour_used_pct": fmt.Sprintf("%.2f", pct)   # writes it
# …and nothing, anywhere, that reads it.`,
        caption: 'The whole bug in one grep: written, never read.',
      },
      {
        type: 'h',
        text: 'Computed from the wrong half of the data',
      },
      {
        type: 'p',
        text: 'It was worse than ignored. The message counter had an exclusion list — and it excluded exactly the high-signal sources. The per-turn usage records that carry the real token counts were tagged one way; the vendor quota snapshots were tagged another. Both were on the do-not-count list.',
      },
      {
        type: 'code',
        lang: 'go',
        code: `func countsAsMessage(env *Envelope) bool {
    switch env.Attributes["granularity"] {
    case "assistant_turn", "daily", "bucket",
         "quota_snapshot", "monthly_snapshot":
        return false   // ← the high-signal sources — all excluded
    default:
        return true
    }
}`,
        caption: 'The records that carried the truth were the ones the counter threw away.',
      },
      {
        type: 'p',
        text: 'So for the exact users the tool was built for — Claude Max, Claude Code, Codex, Copilot — the window count came out near zero. Near-zero of the cap reads as “plenty of room.” The recommendation: continue. Meanwhile the vendor’s meter, sitting one table over in the same database, might be reading 87%. The tool never looked.',
      },
      {
        type: 'quote',
        text: 'The dangerous bug in a measurement tool is not the one that crashes. It is the one that confidently reports a number it computed from the wrong inputs.',
      },
      {
        type: 'h',
        text: 'The confidence was computed from data the number ignored',
      },
      {
        type: 'p',
        text: 'The tell was the confidence label. tokenops grades its own trust: low when it is only seeing keep-alive pings, high when a real per-turn usage source is present. So the moment that per-turn data started flowing in, confidence was promoted to “high.” But that same data was on the exclusion list for the count. The label said “trust this” about a number derived from inputs the label’s own evidence was barred from touching. Confidence and answer came from disjoint halves of the same store — which is exactly why the failure was invisible. Nothing looked broken. It just looked confident.',
      },
      {
        type: 'h',
        text: 'The fix was to read the meter',
      },
      {
        type: 'p',
        text: 'The fix is not clever, and that is the point. When a vendor snapshot exists, use its percentage and its exact reset time — directly, at high confidence. Fall back to the message-count heuristic only when there is no meter to read. It also closed a quieter gap: plans that publish a rolling window but no message cap (Claude Code’s Max and Pro tiers) could not be scored by the count path at all, so they had always come back “unknown.” Reading the meter gives them a real answer for the first time.',
      },
      {
        type: 'code',
        lang: 'text',
        code: `before  →  recommendation: continue      confidence: high     (window: ~0% used)
after   →  recommendation: slow_down     confidence: high     (window: 87% used, resets in 42m)`,
        caption: 'Same session, same instant. One reads the vendor’s meter; one guessed.',
      },
      {
        type: 'p',
        text: 'For the flagship plans the central question — will I hit the cap? — moved from a guess to the vendor’s own number, with the exact reset time attached so “wait for the reset” finally knows how long. It shipped in the next release.',
      },
      {
        type: 'h',
        text: 'The lesson',
      },
      {
        type: 'p',
        text: 'Two lessons, and the second one surprised me. The first is the familiar one: a tool that measures can still measure the wrong thing, and the failure hides because it arrives with a confident number bolted to it. Grade your own signal quality by the inputs you actually used, not the inputs you happen to have.',
      },
      {
        type: 'p',
        text: 'The second: the data you need is often already in your system, written and unread. This was not a missing-data bug. It was a tool that fetched the right answer, filed it away, and then went and computed a different one. The most valuable line of code we shipped that week deleted a heuristic and read a column that had been sitting there the whole time.',
      },
      {
        type: 'quote',
        text: 'Last time, the lesson was that the AI-token economy is full of confident advice measured against the wrong denominator. This time the thing doing the measuring was the one measuring against the wrong denominator.',
      },
      {
        type: 'p',
        text: 'tokenops is open source. It reads the logs and vendor signals your agent already produces and — now — reports rate-limit headroom from the meter, not a guess. Every bug in this post is a real commit; the fix is in the latest release. If you run an AI agent on a flat-rate plan, point it at your own usage and let it tell you the truth before the cutoff does.',
      },
    ],
    cta: {
      heading: 'tokenops is open source',
      body: 'Rate-limit headroom for your AI agent, read from the vendor’s own meter. Local-first, deterministic, no telemetry.',
      href: 'https://github.com/klarlabs-studio/tokenops',
      label: 'View on GitHub',
    },
  },
  {
    slug: 'where-ai-coding-tokens-actually-go',
    title: '800 to 1',
    dek: 'We set out to cut the token bill on our AI-assisted coding. The popular fix — make the model talk in terse shorthand — turned out to touch about 1% of it. Here is what the numbers actually showed, and the tool we built and open-sourced to find out.',
    date: '2026-07-03',
    readingMinutes: 9,
    author: 'Felix Geelhaar',
    accent: '#6366F1',
    tags: ['AI', 'Developer Tools', 'Measurement', 'Open Source'],
    blocks: [
      {
        type: 'p',
        text: 'Most of our development now runs through an AI coding agent. On a flat-rate subscription the dollar cost is fixed, but tokens are not free — they are rate-limit headroom. Burn through them and you hit a mid-task cutoff four hours into a refactor. So we wanted to spend fewer tokens per unit of work.',
      },
      {
        type: 'p',
        text: 'The advice that circulates is simple: tell the model to answer tersely — drop the filler, speak in fragments — and you cut your token usage by "up to 75%." It is a satisfying idea. We decided to measure whether it was true for us before believing it.',
      },
      {
        type: 'stats',
        stats: [
          { value: '~800 : 1', label: 'input tokens vs. output tokens, on our real usage' },
          { value: '0.12%', label: 'of our tokens are the model’s own prose' },
          { value: '$19k', label: 'API-list-price value absorbed by a flat plan (so $0 out of pocket)' },
        ],
      },
      {
        type: 'h',
        text: 'Output is a rounding error',
      },
      {
        type: 'p',
        text: 'Over several weeks of heavy real usage we sent tens of billions of input tokens and received about forty million output tokens back. That is a ratio near 800 to 1. Every turn re-sends the entire growing context — system prompt, tool definitions, file contents, command output, conversation history — to get back a few hundred tokens of reply.',
      },
      {
        type: 'svg',
        id: 'ratio',
        cmd: 'tokenops spend --svg ratio.svg',
        caption: 'From `tokenops spend`. The output bar is 0.12% of the total, drawn to scale — a hairline. That sliver is the only thing “make the AI talk terse” can touch.',
      },
      {
        type: 'p',
        text: 'And it is not an average hiding a lucky week. Bucket the same logs by week and the shape never moves — output stays pinned to the baseline against input, every single week.',
      },
      {
        type: 'svg',
        id: 'tokens-over-time',
        cmd: 'tokenops fmt analyze --svg ./charts   # → tokens-over-time.svg',
        caption: 'From `tokenops fmt analyze`. Input vs output tokens, week by week over recent weeks. The output line hugs the baseline every week — the ratio is structural, not a snapshot.',
      },
      {
        type: 'p',
        text: 'The terse-talking trick compresses only the model’s prose, and it leaves code, tool calls, and structured output alone. That prose is 0.12% of our token volume. Even weighting for the fact that output tokens are priced several times higher than input, the absolute ceiling on what "make the AI talk less" could ever save us is around 1% of the bill. We were about to optimize a rounding error.',
      },
      {
        type: 'quote',
        text: 'The token-saving trick that goes viral optimizes the thing you can see — the model’s words — not the thing you can’t: the context you re-send every single turn.',
      },
      {
        type: 'h',
        text: 'Where the tokens actually live',
      },
      {
        type: 'p',
        text: 'So we pointed the analyzer at the logs the agent already writes and measured the composition of everything that flows into context. It was not the model’s prose. It was not even close.',
      },
      {
        type: 'svg',
        id: 'composition',
        cmd: 'tokenops fmt analyze --svg ./charts   # → composition.svg',
        caption: 'Generated by tokenops from our own logs (`tokenops fmt analyze --svg`). “Model prose” — the slice the terse-speak trick compresses — is third, and small.',
      },
      {
        type: 'p',
        text: 'We did not eyeball this, and we did not draw that chart by hand — tokenops rendered it. The tool reads the JSONL logs the agent already writes and reports the split directly, no daemon, no setup:',
      },
      {
        type: 'code',
        lang: 'console',
        code: `$ tokenops fmt analyze --top 6

Context composition — 768 sessions, 78539 tool results
  SOURCE                 ~TOKENS    SHARE
  Read                     14.3M    46.5%
  Bash                      8.2M    26.6%
  (assistant prose)         3.5M    11.4%
  (user prose)              1.1M     3.7%
  Agent                     861k     2.8%
  Edit                      723k     2.3%`,
        caption: 'tokenops fmt analyze — context composition from your own logs.',
        href: 'https://github.com/klarlabs-studio/tokenops',
        hrefLabel: 'github.com/klarlabs-studio/tokenops',
      },
      {
        type: 'p',
        text: 'And that split is not a one-off snapshot either. Bucket the same logs by week and the mix holds: file reads and command output dominate the context every week, not just on average.',
      },
      {
        type: 'svg',
        id: 'composition-over-time',
        cmd: 'tokenops fmt analyze --svg ./charts   # → composition-over-time.svg',
        caption: 'Also from tokenops. The context mix week by week — Read and Bash stay dominant throughout, while model prose stays a thin band on top.',
      },
      {
        type: 'h',
        text: 'Command output: real, but not where we assumed',
      },
      {
        type: 'p',
        text: 'Command output looked promising, so we built a deterministic compressor for it — 46 per-command formatters that strip the noise from tool output (progress bars, up-to-date chatter, passing-test scaffolding) while guaranteeing that no error, failure, or changed-state line is ever dropped. On a benchmark corpus it removes 57–68% of the volume.',
      },
      {
        type: 'p',
        text: 'Then we ran it against our actual command history — and it reclaimed 1–4%. The formatters are excellent at compressing noisy builds and verbose test runs. Our commands, it turned out, are mostly grep, cat, echo, and small git calls — already terse, nothing to strip. The catalog was not wrong; our usage simply does not lean on the commands it shines at. Honest measurement beat the demo number.',
      },
      {
        type: 'svg',
        id: 'fmt-roi',
        cmd: 'tokenops fmt analyze --svg ./charts   # → fmt-roi.svg',
        caption: 'From `tokenops fmt analyze`. The same 57–68% formatters, measured against our real command mix instead of a benchmark corpus.',
      },
      {
        type: 'h',
        text: 'The real lever: reading the same file twice',
      },
      {
        type: 'p',
        text: 'The biggest slice was file reads. Within it we looked for waste: the same file read more than once, and byte-identical content re-sent. About 16% of reads were repeats and 24% was duplicate content — reclaimable in principle. But more than half of all our reads already used ranged reads (offset/limit), and when we isolated the genuinely wasteful case — the same file read in full, unchanged, twice in a session — it came out to a handful of reads and a few thousand tokens across several sessions.',
      },
      {
        type: 'svg',
        id: 'reads',
        cmd: 'tokenops fmt analyze --svg ./charts   # → reads.svg',
        caption: 'Also from tokenops. Most repeats are ranged or post-edit — legitimate. A hook classifies each re-read live and reclaims only the genuinely wasteful case:',
      },
      {
        type: 'code',
        lang: 'console',
        code: `$ tokenops read-guard stats

read-guard — 112 reads seen across 3 sessions
  repeat reads (same file again in a session): 53
    ├─ reclaimable (unchanged full re-read): 4 · ~5354 tokens
    ├─ post-edit (file changed — not waste):  2
    └─ ranged (intentional partial re-read):  47`,
        caption: 'tokenops read-guard — a Claude Code hook that blocks only redundant re-reads.',
        href: 'https://github.com/klarlabs-studio/tokenops',
        hrefLabel: 'github.com/klarlabs-studio/tokenops',
      },
      {
        type: 'p',
        text: 'In other words: we were already reading efficiently. The lever existed, but for us it was nearly empty. The tool proved that rather than assuming it.',
      },
      {
        type: 'quote',
        text: 'The biggest win was not a compression trick. It was measuring — which killed three plausible optimizations before we shipped snake oil to ourselves.',
      },
      {
        type: 'h',
        text: 'What we shipped',
      },
      {
        type: 'p',
        text: 'The through-line of all of this is the same: you cannot optimize what you have not measured, and the AI-token economy is full of confident advice measured against the wrong denominator. So the useful artifact was never a single compression knob — it was the measurement itself.',
      },
      {
        type: 'p',
        text: 'We built and open-sourced tokenops: a local-first CLI and MCP server. It reads the logs your agent already writes and tells you where your tokens actually go — no daemon, no account, no telemetry leaving your machine. It ships the deterministic command-output formatters, and a hook that reclaims genuinely redundant file re-reads at the source. Every number and chart in this post came out of it, pointed at our own usage.',
      },
      {
        type: 'code',
        lang: 'console',
        code: `$ brew install felixgeelhaar/tap/tokenops

# where do my AI-coding tokens actually go?
$ tokenops fmt analyze

# what would the command-output formatters save on my traffic?
$ tokenops fmt learn`,
        caption: 'Point it at your own logs. Local-first, deterministic, no telemetry.',
        href: 'https://github.com/klarlabs-studio/tokenops',
        hrefLabel: 'github.com/klarlabs-studio/tokenops',
      },
      {
        type: 'h',
        text: 'Point it at your own usage',
      },
      {
        type: 'p',
        text: 'Setup is not installing another optimizer — it is aiming the measurement at your own situation. Everything below reads the logs your agent already writes; the only question is how much you want wired in. Four common starting points, in order of commitment.',
      },
      {
        type: 'p',
        text: 'If you only want to check your own denominator before trusting anyone’s percentage: install, run one command, read the split. No daemon, no account, nothing left running. This is where every number in this post came from.',
      },
      {
        type: 'code',
        lang: 'console',
        code: `$ brew install felixgeelhaar/tap/tokenops

# context composition from the logs already on disk — no daemon, no account
$ tokenops fmt analyze`,
        caption: 'Cost-curious / skeptic — measure first, decide later. Nothing persists.',
        href: 'https://github.com/klarlabs-studio/tokenops',
        hrefLabel: 'github.com/klarlabs-studio/tokenops',
      },
      {
        type: 'p',
        text: 'If you are the person in this post — coding all day against a Claude Max or ChatGPT plan and tired of mid-task cutoffs — bind your plan so tokenops can predict the window, and wire the read-guard hook so genuinely redundant full re-reads never spend tokens. It starts in observe mode; you flip it to active once you have seen what it would block.',
      },
      {
        type: 'code',
        lang: 'console',
        code: `$ tokenops init --detect                      # sniff installed AI clients
$ tokenops plan set anthropic claude-max-20x  # predict the rate-limit window
$ tokenops read-guard hook                    # prints the Claude Code settings.json block`,
        caption: 'Solo dev on a flat-rate plan — predict the cutoff, reclaim redundant re-reads.',
      },
      {
        type: 'p',
        text: 'If you are building your own agent or MCP workflow, the deterministic formatters are the reusable part. Wrap a noisy command so its output is compressed — losslessly for errors and changed state — before it ever reaches context, or run the whole thing as an MCP server your agent calls directly.',
      },
      {
        type: 'code',
        lang: 'console',
        code: `$ tokenops fmt -- go test ./...            # compress this command's output in place
$ eval "$(tokenops fmt hook --shell zsh)"  # then: export TOKENOPS_FMT=1 to activate
$ tokenops serve                           # MCP server over stdio — tools your agent calls`,
        caption: 'Agent / tool builder — the deterministic formatters and MCP tools, in your own pipeline.',
      },
      {
        type: 'p',
        text: 'And if you run a team, the daemon adds per-project and per-session attribution: which project burns the most, and where a specific session went wide. The coach turns that into ranked, dollar- and hour-denominated recommendations — measured against your traffic, not a benchmark corpus.',
      },
      {
        type: 'code',
        lang: 'console',
        code: `$ tokenops start            # daemon: proxy + analytics + dashboard
$ tokenops spend --by agent  # which project burns the most
$ tokenops coach prompts     # per-session waste, ranked by tokens / $ / hours`,
        caption: 'Team / eng lead — attribution across projects and sessions, plus ranked coaching.',
      },
      {
        type: 'h',
        text: 'The lesson',
      },
      {
        type: 'p',
        text: 'For us the honest answer was: you are already lean, and the fashionable optimizations would have bought almost nothing. That is not a disappointing result — it is the correct one, and a tool that can prove it is worth more than one that manufactures a saving. Measure your own usage. The denominator is almost never where the internet says it is.',
      },
    ],
    cta: {
      heading: 'tokenops is open source',
      body: 'Point it at your own logs and see where your AI-coding tokens actually go. Local-first, deterministic, no telemetry.',
      href: 'https://github.com/klarlabs-studio/tokenops',
      label: 'View on GitHub',
    },
  },
  {
    slug: 'meet-mnemos',
    title: 'Meet Mnemos',
    dek: 'AI agents forget everything the moment a session ends, and most “memory” products just bolt fuzzy search onto a pile of text. Mnemos is different: an open-source memory layer that stores facts with evidence, surfaces contradictions instead of silently overwriting, and forgets what stopped mattering — a brain for your agents, running on your own machine. Here is what it does, and how people use it.',
    date: '2026-06-20',
    readingMinutes: 8,
    author: 'Felix Geelhaar',
    accent: '#E11D48',
    tags: ['AI', 'Memory', 'Agents', 'Open Source'],
    blocks: [
      { type: 'p', text: 'Every AI agent has the same amnesia. Close the session and it forgets your codebase, your decisions, your preferences — everything it just learned. The usual fix is to stuff a vector database with snippets of text and hope semantic search pulls the right one back. That helps a little, but it is still fuzzy retrieval over a pile of strings. It has no idea what is true, what changed, or what contradicts what.' },
      { type: 'p', text: 'Mnemos is a different kind of memory. It is open source, runs as a single binary on your own machine, and instead of storing raw text it stores claims — small, checkable statements — each one traceable to the source it came from. When two claims disagree, it says so out loud rather than letting the newer one quietly win. And it does not just sit there between reads and writes: it consolidates, ages, and forgets, the way a memory is supposed to. In short, it behaves less like a database and more like a brain.' },
      { type: 'diagram', id: 'store-vs-memory', caption: 'A store holds bytes between a write and a read. A memory does work in between — and what it hands back depends on that work.' },

      { type: 'h', text: 'What it actually remembers' },
      { type: 'p', text: 'Give Mnemos a line from a meeting note — “we decided to drop the legacy API by Q3, and the new one averages 45ms” — and it does not save the sentence. It extracts two claims: a decision (drop the legacy API by Q3) and a fact (new API ≈ 45ms), each tagged with a type, a confidence, and a link back to the exact note it came from. Ask it later what you decided about the API and you get the decision back with its evidence attached — not a paragraph it hopes is relevant.' },
      { type: 'p', text: 'Now suppose a week later someone writes “the legacy API stays until Q4.” A vector store would happily keep both and hand your agent whichever one ranks higher. Mnemos notices the two decisions collide and flags them as contested — so instead of confidently asserting the wrong quarter, it surfaces the conflict and lets a human settle it. Raising contradictions instead of burying them is the entire point of an evidence layer.' },
      { type: 'quote', text: 'Most memory for AI answers “what text looks similar to my question?” Mnemos answers a harder one: “what do we actually know, what is it based on, and where does it disagree with itself?”' },

      { type: 'h', text: 'It behaves like a brain' },
      { type: 'p', text: 'Storing facts well is only half of it. A real memory does work in the background, and Mnemos runs the same handful of processes a brain does: it encodes new input into claims, consolidates them on a cycle, forgets what has gone weak or stale, retrieves with evidence when asked, and — unusually — reflects, taking the vital signs of its own memory the way you would check a patient.' },
      { type: 'diagram', id: 'brain-mechanisms', caption: 'The five processes a memory needs. Mnemos runs each one continuously — and the fifth, reflect, is the memory measuring its own health.' },
      { type: 'p', text: 'That self-measuring habit is rare in a memory system, and it is where a lot of the interesting engineering lives — enough that we wrote a separate, more technical piece on how a brain takes its own vitals and what running one in production taught us about counting the right thing.' },

      { type: 'h', text: 'How people use it' },
      { type: 'p', text: 'There are two ways in, depending on whether you are wiring up an agent or building an app. Both are local-first, and both leave your data on your side.' },

      { type: 'h', text: 'Give your coding agent a memory' },
      { type: 'p', text: 'If you use an AI coding assistant like Claude Code, this is one command. Mnemos detects your setup and wires itself in through the assistant’s own hooks: it recalls relevant past knowledge before each task, briefs itself at the start of a session, and captures what was learned at the end — automatically, with nothing to call. It even consolidates on a nightly sleep cycle, so the memory stays healthy on its own.' },
      { type: 'code', lang: 'bash', caption: 'One command wires in recall, brief, and capture plus a nightly consolidation. Nothing to call — your agent just starts remembering.', code: '# wire Mnemos into your AI coding assistant\nmnemos init' },
      { type: 'p', text: 'From then on your agent remembers your architecture decisions, the bug you fixed last month, and why you chose Postgres over the alternative — across sessions, across projects, even across machines, because the brain is yours and lives where you put it.' },

      { type: 'h', text: 'Build it into your app' },
      { type: 'p', text: 'If you are building your own AI product, Mnemos is an HTTP API — no SDK, any language. Putting knowledge in and recalling it with evidence months later is a couple of calls:' },
      { type: 'code', lang: 'bash', caption: 'No SDK. Any language with an HTTP client. Put text in; get evidence-backed answers out.', code: '# put knowledge in — Mnemos extracts claims and finds contradictions\ncurl -X POST localhost:7777/v1/process \\\n  -d \'{"text": "We chose Postgres over DynamoDB for cost predictability."}\'\n\n# recall it later, with evidence — months on, same brain\ncurl "localhost:7777/v1/search?q=which+database+did+we+choose"' },
      { type: 'p', text: 'Under the hood it runs a small pipeline — ingest, extract, relate, query — but you only ever touch the two ends: you put text in, and you ask questions and get evidence-backed answers out. It runs on SQLite by default, so there is nothing to provision, and scales to Postgres, MySQL, or libSQL when you need it. There is also an MCP server, so agents can read and write the brain as a native tool.' },

      { type: 'h', text: 'Own your memory' },
      { type: 'p', text: 'The reason Mnemos exists is ownership. Hosted memory services put your users’ data in someone else’s cloud and bill you per call; Mnemos is a binary you run, with your data in your own storage. That is the difference between a nice-to-have and something you can put in a regulated, on-prem, or air-gapped stack. It is MIT-licensed and local-first — no account to create, and no telemetry leaves your machine unless you turn it on.' },
      { type: 'stats', stats: [
        { value: '1 binary', label: 'pure Go, no vendor cloud, no per-call billing' },
        { value: 'evidence', label: 'every claim traces back to the source it came from' },
        { value: 'MIT', label: 'open source, local-first, your data stays yours' },
      ]},
      { type: 'p', text: 'Memory is the piece most AI stacks bolt on last and trust least. Mnemos treats it as the foundation: structured, evidence-backed, contradiction-aware, and yours. Give your agents that, and they stop starting from zero every morning.' },
    ],
    cta: {
      heading: 'Give your agents a memory they own',
      body: 'Mnemos is MIT-licensed, a single Go binary, and local-first. Install it, run `mnemos init`, and your agent starts remembering — with evidence.',
      href: 'https://github.com/klarlabs-studio/mnemos',
      label: 'Get started on GitHub',
    },
  },
];


/** Dated editorial notes for historic articles. The original measurements and text stay unchanged. */
export const factoryFollowups: Record<string, { date: string; text: string }> = {
  'the-check-that-said-no': { date: '29 December 2026', text: 'This August account of checks that appeared green without establishing evidence is part of the history behind our software factory. Our new series traces how independent verification, build evidence and release decisions came together.' },
  'where-ai-coding-tokens-actually-go': { date: '29 December 2026', text: 'These July measurements are historical, not a promise of savings on every workload. The factory series revisits agent efficiency in the context of model selection, independent review and completed work. For a current TokenOps installation, see the linked repository: the maintained cask is klarlabs-studio/tap/tokenops (checked 29 December 2026).' },
  'the-tool-was-guessing': { date: '29 December 2026', text: 'This earlier measurement failure is an example of why the factory must distinguish observed evidence from estimates. Follow the new series as we apply the same principle to delivery and reliability.' },
  'the-drift-nobody-checks-for': { date: '29 December 2026', text: 'This August report describes Roady at v0.16. Roady is Apache-2.0 licensed; for current installation instructions see the repository. The factory series explores how a durable plan and auditable execution fit together.' },
  'one-belief-one-trust': { date: '29 December 2026', text: 'This October experiment is a historical benchmark, not a current performance claim. The software factory series connects evidence-backed memory with independent verification and measurable improvement.' },
  'is-the-brain-healthy': { date: '29 December 2026', text: 'The memory health measurements here were made in July. Our factory series revisits what evidence-backed learning means for agents across the delivery loop.' },
  'from-store-to-brain': { date: '29 December 2026', text: 'This earlier explanation of the memory layer provides background for the factory series, where we consider what agents need to retain and how to verify what they learn.' },
  'meet-mnemos': { date: '29 December 2026', text: 'This introduction describes Mnemos at the time of writing. Follow the software factory series for the broader context of memory, planning and verified software delivery.' },
};
