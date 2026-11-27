---
name: agent-analytics-growth
description: "Find where a site loses signups and the next fix to test. Starts with a no-account audit of the Agent Analytics demo project in seconds, then hands off to sign-in, tracking, and the free compare read on the user's own site. Uses the agent-analytics skill for setup and reads."
version: 0.2.2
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

This skill is the entry point. It uses the `agent-analytics` skill (served by the same MCP server, or installed from the same repo) for sign-in, project setup, tracking, reads, and the paid-tier handoff. Follow its rules for anything beyond this flow.

## Step 1: Demo audit, no account (under 60 seconds)

Run this first unless the user already has an Agent Analytics project and asks to skip the demo. The demo project is `agentanalytics-demo`: synthetic, read-only, no sign-in, and it does not touch a saved CLI login.

If the Agent Analytics MCP tools are available in this session, use them:

1. `analytics_funnel` once, with `project` `agentanalytics-demo`, `steps` `[{"event":"page_view"},{"event":"signup_started"},{"event":"signup"}]`, and `breakdown` `path`. One call. Read `breakdowns` in that response for the per-entry-page leak. Do not make a second funnel call, and do not wait for a plain funnel to list entry pages.
2. `get_experiment` with `id` `exp_demo_signup_cta`

Otherwise use the CLI. The same path breakdown is `--breakdown path` on that one funnel command:

```bash
npx --yes @agent-analytics/cli@0.5.44 --demo funnel agentanalytics-demo --steps "page_view,signup_started,signup" --breakdown path
npx --yes @agent-analytics/cli@0.5.44 --demo experiments get exp_demo_signup_cta
```

Answer in this shape, using the numbers the reads return, not the example below:

- Leak: the step with the lowest conversion.
- Evidence: the counts for that step.
- Next fix to test: one change aimed at that step.
- Caveat: what the data cannot prove yet, such as an experiment below its minimum exposures.

Example of the shape (demo numbers move every day as the demo window rolls forward, so quote the reads, never these words):

> Leak: `/docs`. Of the visitors who start signup there, 23 of 54 finish, against 32 of 52 on `/`.
> Evidence: the one funnel with `breakdown` `path`, signup_started to signup on `/docs` versus `/`, plus the `signup_cta` experiment, where `new_cta` leads control on start rate.
> Next fix to test: the signup handoff from the docs page. Shipping `new_cta` alone would not fix it, because the docs leak happens after the click.
> Caveat: demo data, and the experiment's probability and minimum exposures decide whether `new_cta` is a call yet.

Compare finish rates from `breakdowns` (signup users divided by signup_started users on each path). Quote those counts. A smaller finish rate on one path is the handoff leak.

State plainly that this is demo data. Do not present demo numbers as the user's numbers.

## Step 2: Same audit on the user's own site

Ask before signing in. Then follow the `agent-analytics` skill:

1. Sign in with normal browser approval. Request the lowest access level that fits.
2. Create or identify the project and install the project-owned tracker with consent.
3. Discover the events that already fire before adding any (see Event discovery below). Add a named CTA event only if none exists, and verify the first one arrives.

### Event discovery, before choosing a goal

Do not assume an event name. Many sites already track their CTA under their own name, and a name copied from an example may have no rows.

1. `get_project_context` (free): goals, activation events, and the glossary say which events the owner treats as the CTA, signup, and activation.
2. `analytics_overview` with `days` `30` (free): the `events` list is the top events, each with its count and unique users. It is not the full event list. For the full list, use the properties and events discovery tools: MCP `properties` (Pro), CLI `properties`, and CLI `events`. Pick the CTA, signup, and activation events from names that actually have users.
3. On Pro, `properties` adds each event's first and last seen dates, and `list_experiments` gives each active test's `goal_event`.
4. Flag a goal that stopped firing only from per-host numbers, and only when the expected 7-day count is at least 3. The 30-day event rate and the 7-day page_view unique users must be for the same hostname. Expected count is (30-day unique users for that event / 30-day page_view unique users) times the 7-day page_view unique users on the same host. If the expected count is under 3, say it is low traffic, not stopped. If the only numbers are site-wide, do not flag the event. Say the read needs a hostname filter. When the expected count is at least 3 on that hostname, flag the event if it is in the 30-day list but missing from the 7-day list for that hostname, or its `last seen` date is days before today, or its 7-day users fell far below a quarter of its 30-day users, while `page_view` keeps arriving. When it is a running experiment's goal, say so before reading the experiment. Then check whether the event broke or people simply stopped clicking: the same click under another name (for example a generic `cta_click` on the same page), on the same hostname, rules out a broken event. Filter by `properties.hostname` when several sites share one project and the same path.
5. Only when no CTA event exists, add one (for example `data-aa-event="signup_cta_clicked"`) and verify the first one arrives.

## Step 2b: First insight on the user's own site, free

Do this before any upsell, on the free plan, as soon as the first events arrive (same day is fine; 7 days is better).

Ask the user for the landing hostname, or infer it from the project's domain when that origin is already known. Pass it on the first read. Do not start from a site-wide overview.

1. `growth_audit` is the first own-site read when the MCP tools are available. It is hosted (`POST /audit`) and it is free once: one successful call, status ok, per account, for the life of the account. Ask before calling it on a free account. A second successful audit needs Pro. Call it with `project` and `hostname`. `hostname` is one hostname string, or a list of hostnames. Pass `cta_event` when Event discovery already found the real signup CTA. Pass `signup_event` when the signup event is known. Send `exclude_hostnames` only when the user named hosts to leave out. An empty `exclude_hostnames` list includes every host. Omitting both `hostname` and `exclude_hostnames` makes the server exclude hosts whose names start with `app.`
2. Build the answer from that audit: `leak`, `funnel`, `pages`, and `stopped_events`. Quote `filters` and `traffic_by_hostname` so the hostname filter is visible. `stopped_events` uses a threshold of 3 firings, not 3 users, so treat one as a prompt to check tracking, not proof the event broke. Those stopped events are limited to the `hostname` you passed.
3. Use `analytics_overview` only as a fallback, when `growth_audit` is not in the session, the session is CLI-only, the audit returns status `no_data`, or the call returns `PRO_REQUIRED` with reason `free_audit_used`. Status `no_data`, a 400 validation error, a server error, and 429 `free_audit_in_progress` do not use the free audit. On `free_audit_in_progress`, wait for `Retry-After` and call `growth_audit` again. On `free_audit_used`, explain the block, use the `payment` handoff, then use this overview fallback.

Overview fallback:

1. `analytics_overview` with `project` and `days` `30` (CLI: `stats <project> --days 30`). The `events` list is the top events, each with its count and unique users. It is not the full event list. For the full list, use the properties and events discovery tools (`properties` and `events`). Also read `sessions.bounce_rate`, `countries`, and the daily `timeSeries`.
2. `analytics_overview` again with `days` `7`.

Build the fallback answer from those two reads only:

- Site-wide chain: unique users on `page_view`, then the CTA event, then `signup`, then the activation event (for example `project_created`), with the rate between each pair. The biggest drop is the leak. Say these users are site-wide, so the leak is not the landing page until a hostname filter is applied.
- Stopped events: only evaluate a stopped event with per-host numbers, and only when the expected 7-day count is at least 3. The 30-day event rate and the 7-day page_view unique users must be for the same hostname. Expected count is (30-day unique users for that event / 30-day page_view unique users) times the 7-day page_view unique users on the same host. If the expected count is under 3, say it is low traffic, not stopped. If the only numbers are site-wide, do not flag the event. Say the read needs a hostname filter. When the expected count is at least 3 on that hostname, an event in the 30-day list that is missing from the 7-day list, or whose 7-day users fell far below a quarter of its 30-day users, may have stopped firing. Say so before reading any test that uses it as a goal.
- One more signal if it is clear: bounce rate above 70%, one country with most users, or a day-of-week dip in `timeSeries`.

Answer in the Step 1 shape (leak, evidence, next fix, caveat), with the user's own numbers. Caveats to state: these are site-wide unique users, not an ordered funnel, and server-side events such as `signup` may not join to browser visitors.

Then, and only then, name what Pro adds for this exact leak: `analytics_funnel` for the ordered steps, `analytics_breakdown` by `path` to find the page that leaks, and `get_experiment` to test the fix. One sentence, tied to the leak just found.

Plan limits on the user's own site, so the agent does not promise more than the plan gives:

- Free once per account: `growth_audit`. One successful call (status ok) uses it. A second successful audit needs Pro.
- Free on all plans: `analytics_overview` (CLI `stats`), `compare` (the shipped-change read, including `compare` with `metric`), `all_sites_overview`, `get_project_context`, `list_projects`, and `account_usage`.
- Pro: `query`, funnels, experiments, `errors`, and `vitals`, plus `analytics_breakdown`, `analytics_pages`, `analytics_paths`, `analytics_insights`, `analytics_retention`, `sessions`, `properties`, and `run_sql`. The demo opens these only because it is the demo.

If a read returns `PRO_REQUIRED` or a free-tier cap, explain what was blocked. With the MCP tools, use the `payment` handoff in the error, or call `account_usage` for the same human payment link, then call `account_usage` again after the user upgrades and retry. With the CLI, use the paid-tier handoff in the `agent-analytics` skill. Do not change pricing, checkout, or plan settings.

## Step 3: Ship one fix and read it for free

1. If the leak is copy, draft two review-ready variants of that one element for the user. Do not edit production copy without the user's approval.
2. After the user ships one change, read it once with `compare`, on a day when the compare window does not include today. Ship day + 8 is that day when `window_days` is `7`.

With the MCP tools: `compare` with `project`, `goal_event` (the CTA event found in Event discovery), `denominator_event` `page_view`, `ship_date` `YYYY-MM-DD`, and `window_days` `7`.

Otherwise use the CLI:

```bash
npx --yes @agent-analytics/cli@0.5.44 compare <project> --ship-date <YYYY-MM-DD> --days 7 --goal <cta_event> --denominator page_view
```

Report the API's `verdict` and `reason` (`keep`, `revert`, or `extend`). Do not compute the verdict yourself. Before/after is not causal.

When weekly denominator unique users are under 200 (the 7-day `page_view` unique users, or `denominator_unique_users` on a 7-day compare), do not use `window_days` `7` and do not report `extend` with reason `below_min_sample` as the final read. Use `window_days` `14` (CLI `--days 14`) and read on ship day + 15 so the window does not include today. `compare` rejects a window that ends in the future. If ship day + 15 has not passed, do not send `window_days` `14`. Pass explicit lower minimums on the completed window and say that you lowered them. If that 14-day compare still has denominator unique users under 200, pass explicit lower minimums (`rule.min_denominator` and `rule.min_goal_events`, CLI `--min-denominator` and `--min-goal-events`) and say that you lowered them. Do not use `window_days` `28` unless ship day + 29 has already passed.

## Rules

- Demo first, then the user's site. One leak and one next fix per answer.
- Never call demo numbers the user's numbers.
- Never claim Pro reads are free.
- No production edits, experiments, or deploys without the user's explicit approval.
