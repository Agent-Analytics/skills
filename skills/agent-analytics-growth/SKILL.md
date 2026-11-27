---
name: agent-analytics-growth
description: "Find where a site loses signups and the next fix to test. Starts with a no-account audit of the Agent Analytics demo project in seconds, then hands off to sign-in, tracking, and the free compare read on the user's own site. Wraps the agent-analytics and agent-analytics-autoresearch skills."
version: 0.1.0
author: dannyshmueli
license: MIT
repository: https://github.com/Agent-Analytics/skills
homepage: https://agentanalytics.sh
compatibility: "Works with the Agent Analytics MCP tools when the session has them. Otherwise needs npx for the official CLI. The demo step needs no account and no API key."
tags:
  - growth
  - analytics
  - signup
  - conversion
  - experiments
provides:
  - capability: agent-analytics-growth
metadata:
  openclaw:
    requires:
      anyBins:
        - npx
---

# Agent Analytics Growth

Use this skill when the user asks where they lose signups, why conversion is low, what to fix next on a landing page, or wants to see what Agent Analytics does before signing up.

The outcome: one leak, one piece of evidence, and one next fix to test. Saves the hour spent clicking through dashboards. A fix that lifts signups makes money.

This skill is the entry point. It wraps two skills from the same repo:

- `agent-analytics` for sign-in, project setup, tracking, reads, and the paid-tier handoff.
- `agent-analytics-autoresearch` for review-ready copy variants once a leak is known.

If either skill is installed, follow its rules for anything beyond this flow.

## Step 1: Demo audit, no account (under 60 seconds)

Run this first unless the user already has an Agent Analytics project and asks to skip the demo. The demo project is `agentanalytics-demo`: synthetic, read-only, no sign-in, and it does not touch a saved CLI login.

If the Agent Analytics MCP tools are available in this session, use them:

1. `analytics_funnel` with `project` `agentanalytics-demo` and `steps` `[{"event":"page_view"},{"event":"signup_started"},{"event":"signup"}]`
2. `get_experiment` with `id` `exp_demo_signup_cta`

Otherwise use the CLI:

```bash
npx --yes @agent-analytics/cli@0.5.43 --demo funnel agentanalytics-demo --steps "page_view,signup_started,signup"
npx --yes @agent-analytics/cli@0.5.43 --demo experiments get exp_demo_signup_cta
```

Answer in this shape, using the numbers the reads return, not the example below:

- Leak: the step with the lowest conversion.
- Evidence: the counts for that step.
- Next fix to test: one change aimed at that step.
- Caveat: what the data cannot prove yet, such as an experiment below its minimum exposures.

Example from a real run on Nov 27, 2026 (numbers can change):

> Leak: the landing step. 135 visitors, 33 started signup (24%). Everyone who started finished (33 of 33), so the form is not the problem.
> Evidence: the `signup_cta` experiment shows `new_cta` at 29.2% vs control 19.1% (+53.1%, 91% probability best).
> Next fix to test: the landing CTA, which the experiment already targets.
> Caveat: 63 of 100 minimum exposures per variant, so it is not a decision yet.

Do not use `paths` or a `path` breakdown for this step. On the demo project they return no paths or a single `/` row today.

State plainly that this is demo data. Do not present demo numbers as the user's numbers.

## Step 2: Same audit on the user's own site

Ask before signing in. Then follow the `agent-analytics` skill:

1. Sign in with normal browser approval. Request the lowest access level that fits.
2. Create or identify the project and install the project-owned tracker with consent.
3. Add a named event for the signup CTA (for example `data-aa-event="signup_cta_clicked"`) and verify the first useful event.

Plan limits on the user's own site, so the agent does not promise more than the plan gives:

- Free on all plans: `compare`, the shipped-change read, including `compare` with `metric`.
- Pro: `query`, funnels, experiments, `errors`, and `vitals`. The demo opens funnels and experiments only because it is the demo.

If a read returns `PRO_REQUIRED` or a free-tier cap, explain what was blocked and use the paid-tier handoff in the `agent-analytics` skill. Do not change pricing, checkout, or plan settings.

## Step 3: Ship one fix and read it for free

1. If the leak is copy, offer `agent-analytics-autoresearch` to produce two review-ready variants. Do not edit production copy without the user's approval.
2. After the user ships one change, read it once on ship day + 8 with `compare`:

```bash
npx --yes @agent-analytics/cli@0.5.43 compare <project> --ship-date <YYYY-MM-DD> --days 7 --goal signup_cta_clicked --denominator page_view
```

Report the API's `verdict` and `reason` (`keep`, `revert`, or `extend`). Do not compute the verdict yourself. Before/after is not causal.

## Rules

- Demo first, then the user's site. One leak and one next fix per answer.
- Never call demo numbers the user's numbers.
- Never claim Pro reads are free.
- No production edits, experiments, or deploys without the user's explicit approval.
