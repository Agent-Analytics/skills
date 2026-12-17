# Agent Analytics Skills

**Ask your agent where your site loses signups and what to fix next.** It saves the hour spent in dashboards, and a fix that lifts signups makes money.

**One MCP connection gives your agent the tools and the skill, no separate install:** `claude mcp add agent-analytics --transport http https://mcp.agentanalytics.sh/mcp`. Agents without MCP: `npx skills add agent-analytics/skills`.

**Claude Code plugin** (MCP connection plus all three skills): `/plugin marketplace add Agent-Analytics/skills`, then `/plugin install agent-analytics --marketplace Agent-Analytics/skills`. Cursor reads the same repo through `.cursor-plugin/plugin.json`.


**Real output, no account, about 3 seconds** (demo project, Nov 27, 2026):

```text
$ npx --yes @agent-analytics/cli@0.5.44 --demo funnel agentanalytics-demo --steps "page_view,signup_started,signup"
  1. page_view        135 strict survivors
  2. signup_started    33 strict survivors  24% strict conversion
  3. signup            33 strict survivors  100% strict conversion
  Overall conversion: 24%
```

Then ask: "Run a growth audit." The `agent-analytics-growth` skill names the leak (the landing step, not the form), the evidence, and one next fix to test, then moves to your own site.

The MCP server at `mcp.agentanalytics.sh` serves the `agent-analytics` and `agent-analytics-growth` skills through the MCP skills extension (`io.modelcontextprotocol/skills`). Claude Code 2.1.332 and later lists MCP skills in the `/` menu. `agent-analytics-autoresearch` is not served by the MCP server; install it with `npx skills add` if you want it.

This package installs three Agent Analytics skills for coding-agent workflows: `agent-analytics-growth`, the outcome-first entry point; one compact operating skill for setup, instrumentation, analytics reads, and experiment operations; and one structured autoresearch skill for review-ready growth variants.

```bash
npx skills add agent-analytics/skills
```

List the available skills without installing:

```bash
npx skills add agent-analytics/skills --list
```

Install one skill explicitly:

```bash
npx skills add agent-analytics/skills --skill agent-analytics-growth
npx skills add agent-analytics/skills --skill agent-analytics
npx skills add agent-analytics/skills --skill agent-analytics-autoresearch
```

This repo intentionally contains only public skill definitions. The CLI is the execution substrate for live Agent Analytics work; the scanner is an optional helper for URL-only or no-code audits, not the source of truth when repository code is available.

## Skills

### `agent-analytics-growth`

Find where a site loses signups and the next fix to test. It starts with a no-account audit of the demo project `agentanalytics-demo` (MCP `analytics_funnel` and `get_experiment`, or CLI `--demo`), then hands off to sign-in and tracking. On the user's own site it gives a first insight from free reads only (`analytics_overview` over 30 and 7 days: the visitor to CTA to signup chain, its biggest drop, and goal events that stopped firing) before naming what Pro adds. `compare` is the free read for a shipped change. `query`, funnels, breakdowns, experiments, `errors`, and `vitals` are Pro.

### `agent-analytics`

Product analytics with your AI agent: the operating skill for using the official Agent Analytics CLI to set up measurement, read product signals, diagnose activation and retention, run experiments, and keep compact product context close to the data.

Use it when you want an agent to:

- classify whether work belongs to a project, a surface inside a project, or a related-project portfolio before setup, analytics reads, or instrumentation recommendations; see <https://docs.agentanalytics.sh/guides/projects-surfaces-portfolios/>
- create or identify the right project and install the project-owned tracker with consent
- treat the base tracker snippet as the start of instrumentation, not the full instrumentation plan
- add only meaningful custom events tied to this repo's product workflows and explain what each event enables
- avoid custom duplicates for automatic tracker signals such as page views, paths, referrers, UTMs, sessions, device/browser, country, and first-touch attribution
- use tracker capabilities deliberately for named CTAs, signup intent, pricing interactions, checkout steps, install/setup progress, activation milestones, `data-aa-event`, `data-aa-impression`, `window.aa.track(...)`, server-side tracking, and optional scroll depth, forms, downloads, errors, performance, and SPA tracking only when they unlock a concrete decision. Default install snippets include `data-track-vitals="true"`
- verify the first useful event after setup
- read and maintain compact Project Context: goals, activation events, event-name glossary entries, and date annotations for major landing page, pricing, onboarding, feature, release, or experiment changes
- configure cross-project identity stitching only when intentional, using both tracker `data-link-domains` and `portfolios create/update`
- answer product analytics questions with a decision, metric definition, evidence, caveat, and one bounded next action
- read Web Vitals or page speed with the Pro vitals read first: CLI `vitals`, MCP `web_vitals`, API `POST /vitals`. p75 is the headline. Hosted stores `cwv_*` on `page_view`. Self-hosted core stores `$web_vitals`. `cwv_pass` is true when LCP, INP, and CLS p75 are all good
- read Pro numeric aggregations with `query`, such as sum of `revenue` from `aa.track('purchase', { revenue: 29, currency: 'USD' })`. For a custom property, check `properties_received` for the event that carries the key
- group one `query` by a single `properties.<key>` plus `event`, `date`, `user_id`, `session_id`, or `country`. Prefer `query` and `analytics_breakdown`. Use MCP `run_sql` or CLI `aa sql` only when those cannot express the question. SQL reads `events` and `sessions` inside a time window (`days` default 7, max 90). Each of `events` and `sessions` may be referenced at most once (one join is fine, no self-join). A `LIMIT` must be a plain integer. One query at a time per account, at most 1,000 rows, and is Pro. On `SQL_BUSY`, `SQL_COOLDOWN`, or `SQL_UPSTREAM_RATE_LIMITED`, wait for `Retry-After` instead of retrying in a loop
- read a shipped change with free `compare` on ship day + 8, pass `metric` `p75(cwv_lcp)`, `--metric-event page_view` on hosted, and `better=lower`, report `lift`, `raw_lift`, and window `value` (`extend` / `no_interval_for_metric` is not a keep or revert), and run Pro `errors <project> --since 7d --new-since <ship date>` beside that compare

Copyable setup task:

```text
Set up Agent Analytics for this project. If browser approval is needed, open it and wait for me. I will sign in with Google or GitHub and approve it. If the browser callback cannot resume you, ask me for the finish code as a fallback. After that, create or identify the matching Agent Analytics project, install the project-owned tracker, add only meaningful custom events tied to this repo's product workflows, explain what each event enables, and verify the first useful event.
```

Use normal browser approval first in Claude Code, Codex, Cursor, and local CLI runtimes:

```bash
npx --yes @agent-analytics/cli@0.5.44 login --level admin
npx --yes @agent-analytics/cli@0.5.44 create my-site --domain https://mysite.com
npx --yes @agent-analytics/cli@0.5.44 login --project my-site --level read
npx --yes @agent-analytics/cli@0.5.44 events my-site --event <first_useful_event> --days 7 --limit 20
```

When the project already exists, name it: `login --project <name> --level read`. Request the lowest level that fits. Read is the default. Request manage only when the user asked to change data or erase someone. When the account has no project yet, or the user asks to create one, log in with `--level admin` and no `--project` (All projects), run create, then use read or manage for normal work. Creating a project needs admin with All projects. Context, annotations, experiments, feedback and replay writes need manage. A 404 on another project means the session is limited to its granted project. `whoami` shows the granted project and level; `legacy` means an older all-projects session.

Use `login --detached` only for Paperclip, OpenClaw, issue-based or headless runtimes, or when the local browser callback cannot work. Pass `--project <name> --level read` on that login as well. For a new project, use `login --detached --level admin` with no `--project`.

For paid-tier blocks, run the intended command first. If the CLI returns `PRO_REQUIRED` or a free-tier read cap, use the CLI upgrade handoff. The dashboard page first confirms the same account as the CLI, explains that the requested task needs Pro, and then opens payment. The full command and private analysis context stay in the agent session. `query` numeric aggregations and `errors` are Pro. `compare`, including `compare` with `metric`, stays free on all plans.

Subject erasure is not an analytics read. `aa erase` and MCP `erase_subject` delete one person's data permanently. Run them only when the user explicitly asked to delete that person. The call needs `confirm` `erase`, exactly one subject (`user_id`, `session_id`, or `email`), and an idempotency key. Erasure needs manage or admin. That level grants the opt-in scope `erasures:write`. A read session gets 403 `FORBIDDEN_SCOPE`. Erasure is never part of the default analytics loop. Report the receipt id and counts back.

### `agent-analytics-autoresearch`

The Autoresearch skill runs a structured growth loop for landing pages, onboarding, pricing, CTAs, signup, checkout, activation, and experiment candidates.

It can use Agent Analytics, PostHog, GA4, Mixpanel, SQL, CSV exports, product logs, screenshots summarized by the user, or a written data brief. It works best with Agent Analytics because the agent can pull fresh snapshots through the MCP tools, inspect funnels and events, and use experiment results in the next run.

When using Agent Analytics data, Autoresearch should read Project Context before a snapshot and feed back only durable product truth after human correction or measured evidence. It should not store noisy round notes, weekly numbers, temporary spikes, pasted reports, PII, or unconfirmed guesses as project memory.

Use it when you want the agent to:

- collect or read an analytics snapshot
- preserve product truth and drift constraints
- generate, critique, synthesize, and blind-rank variants
- output two review-ready variants for an A/B test
- rerun after live experiment data arrives

Related canonical links:

- Package repo: <https://github.com/Agent-Analytics/skills>
- Agent Analytics: <https://agentanalytics.sh>
- Docs: <https://docs.agentanalytics.sh/>
- CLI package: <https://github.com/Agent-Analytics/agent-analytics-cli>
- Autoresearch Growth template: <https://github.com/Agent-Analytics/autoresearch-growth>
