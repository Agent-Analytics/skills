import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const skill = readFileSync(join(root, 'skills/agent-analytics-growth/SKILL.md'), 'utf8');
const readme = readFileSync(join(root, 'README.md'), 'utf8');
const license = readFileSync(join(root, 'LICENSE'), 'utf8');

describe('agent-analytics-growth skill contract', () => {
  it('has frontmatter with the outcome-first name', () => {
    assert.match(skill, /^---\nname: agent-analytics-growth\n/);
    assert.match(skill, /description: "Find where a site loses signups/);
  });

  it('starts on the no-account demo through hosted MCP', () => {
    assert.match(skill, /agentanalytics-demo/);
    assert.match(skill, /analytics_funnel/);
    assert.match(skill, /get_experiment/);
    assert.match(skill, /https:\/\/mcp\.agentanalytics\.sh\/mcp/);
    assert.match(skill, /exp_demo_signup_cta/);
    assert.match(skill, /Try with demo data/);
    assert.match(skill, /No account or credentials are needed/);
    assert.match(skill, /All 39 registered MCP tools are callable safely/);
    assert.match(skill, /create_project/);
    assert.match(skill, /set_project_context/);
    assert.match(skill, /append_project_annotation/);
    assert.match(skill, /create_experiment/);
    assert.match(skill, /update_experiment/);
    assert.match(skill, /delete_experiment/);
    assert.match(skill, /erase_subject/);
    assert.match(skill, /growth_audit/);
    assert.match(skill, /demo: true/);
    assert.match(skill, /persisted: false/);
    assert.doesNotMatch(skill, /synthetic, read-only, and no sign-in/);
  });

  it('never presents Pro reads as free', () => {
    assert.match(skill, /Pro: `query`, funnels, experiments, `errors`, and `web_vitals`/);
    assert.match(skill, /Free on all plans: `analytics_overview`, `compare`/);
    assert.match(skill, /`analytics_breakdown`, `analytics_pages`, `analytics_paths`, `analytics_insights`/);
    assert.match(skill, /Never claim Pro reads are free/);
    assert.match(skill, /Do not change pricing, checkout, or plan settings/);
  });

  it('gives a free own-site first insight before any upsell', () => {
    const step = skill.split('## Step 2b')[1].split('## Step 3')[0];
    assert.match(step, /analytics_overview` with `project` and `days` `30`/);
    assert.match(step, /`days` `7`/);
    assert.match(step, /Stopped events/);
    assert.match(step, /Then, and only then, name what Pro adds for this exact leak/);
    assert.ok(step.indexOf('Site-wide chain') < step.indexOf('what Pro adds'));
  });

  it('does not quote fixed demo numbers that roll daily', () => {
    assert.doesNotMatch(skill, /\+53\.1%|29\.2%|135 visitors/);
  });

  it('gives MCP paths for compare and the paid-tier handoff', () => {
    const step3 = skill.split('## Step 3')[1];
    assert.match(step3, /Call `compare` with `project`, `goal_event` \(the CTA event[^)]*\), `denominator_event` `page_view`, `ship_date` `YYYY-MM-DD`, and `window_days` `7`/);
    assert.match(skill, /call `get_agent_analytics_usage_limits` after the user upgrades/);
    const core = readFileSync(join(root, 'skills/agent-analytics/SKILL.md'), 'utf8');
    const setup = readFileSync(join(root, 'skills/agent-analytics/references/setup-auth.md'), 'utf8');
    assert.doesNotMatch(core, /compatibility: Requires npx/);
    assert.match(core, /If an MCP tool returns `PRO_REQUIRED`.*call `get_agent_analytics_usage_limits`/);
    assert.match(setup, /If a tool returns `PRO_REQUIRED`.*call `get_agent_analytics_usage_limits`/);
  });

  it('discovers real events before choosing a goal and flags goals that stopped firing', () => {
    const discovery = skill.split('### Event discovery')[1].split('## Step 2b')[0];
    assert.match(discovery, /Do not assume an event name/);
    assert.match(discovery, /`get_project_context` \(free\)/);
    assert.match(discovery, /`analytics_overview` with `days` `30` \(free\)/);
    assert.match(discovery, /Flag a goal that stopped firing/);
    assert.match(discovery, /properties\.hostname/);
    assert.match(discovery, /Only when no CTA event exists, add one/);
    assert.doesNotMatch(skill.split('## Step 3')[1], /signup_cta_clicked/);
  });

  it('does not send agents to a skill the MCP server does not serve', () => {
    assert.doesNotMatch(skill, /autoresearch/);
  });

  it('keeps demo numbers apart from user numbers', () => {
    assert.match(skill, /Never call demo numbers the user's numbers/);
  });

  it('has no em dashes in new copy', () => {
    assert.equal(skill.includes('\u2014'), false);
    assert.equal(readme.split('## Skills')[0].includes('\u2014'), false);
  });

  it('leads the README with outcome, MCP install, skills fallback, and real demo output', () => {
    const top = readme.split('## Skills')[0];
    assert.match(top, /where your site loses signups/);
    assert.ok(top.includes('claude mcp add agent-analytics --transport http https://mcp.agentanalytics.sh/mcp'));
    assert.ok(top.includes('npx skills add agent-analytics/skills'));
    assert.match(top, /Overall conversion: 24%/);
    assert.ok(readme.includes('npx skills add agent-analytics/skills --skill agent-analytics-growth'));
  });

  it('ships an MIT license matching the other Agent Analytics repos', () => {
    assert.match(license, /^MIT License\n\nCopyright \(c\) 2026 Agent Analytics/);
  });

  it('bumps the growth skill version', () => {
    assert.match(skill, /^version: 0\.3\.0$/m);
  });

  it('starts the own-site read with free-once growth_audit and a hostname', () => {
    const step2b = skill.split('## Step 2b')[1].split('## Step 3')[0];
    assert.match(step2b, /Ask the user for the landing hostname, or infer it/);
    assert.match(step2b, /`growth_audit` is the first own-site read/);
    assert.match(step2b, /it is free once/);
    assert.match(step2b, /Call it with `project` and `hostname`/);
    assert.match(step2b, /`hostname` is one hostname string, or a list of hostnames/);
    assert.match(step2b, /Pass `cta_event`/);
    assert.match(step2b, /Pass `signup_event`/);
    assert.match(step2b, /`exclude_hostnames`/);
    assert.match(step2b, /Use `analytics_overview` only as a fallback/);
    assert.ok(step2b.indexOf('growth_audit') < step2b.indexOf('analytics_overview'));
    assert.match(step2b, /Free once per account: `growth_audit`/);
    assert.doesNotMatch(step2b, /It uses only free reads/);
  });

  it('flags a stopped event only from per-host numbers when the expected 7-day count is at least 3', () => {
    const discovery = skill.split('### Event discovery')[1].split('## Step 2b')[0];
    const step2b = skill.split('## Step 2b')[1].split('## Step 3')[0];
    const gate = /expected 7-day count is at least 3/;
    const formula = /30-day unique users for that event \/ 30-day page_view unique users\) times the 7-day page_view unique users on the same host/;
    const lowTraffic = /say it is low traffic, not stopped/;
    const siteWide = /If the only numbers are site-wide, do not flag the event\. Say the read needs a hostname filter\./;
    for (const section of [discovery, step2b]) {
      assert.match(section, gate);
      assert.match(section, formula);
      assert.match(section, lowTraffic);
      assert.match(section, /per-host numbers/);
      assert.match(section, siteWide);
      assert.ok(section.search(gate) < section.search(/missing from/));
      assert.ok(section.search(lowTraffic) < section.search(/missing from/));
      assert.ok(section.search(siteWide) < section.search(/missing from/));
      assert.doesNotMatch(section, /use the 7-day page_view unique users from/);
    }
  });

  it('asks for one demo funnel with breakdown path and a real docs finish rate', () => {
    const step1 = skill.split('## Step 1')[1].split('## Step 2')[0];
    assert.match(step1, /`analytics_funnel` once, with `project` `agentanalytics-demo`/);
    assert.match(step1, /`breakdown` `path`\. One call\./);
    assert.match(step1, /23 of 54/);
    assert.match(step1, /32 of 52 on `\/`/);
    assert.match(step1, /Read `breakdowns`/);
    assert.doesNotMatch(step1, /almost none/);
    assert.doesNotMatch(step1, /Do not use `paths` or a `path` breakdown/);
    assert.equal((step1.match(/analytics_funnel/g) || []).length, 1);
  });

  it('uses a 14-day compare, then lower minimums, and not 28 days early', () => {
    const step3 = skill.split('## Step 3')[1];
    assert.match(step3, /weekly denominator unique users are under 200/);
    assert.match(step3, /do not report `extend` with reason `below_min_sample` as the final read/);
    assert.match(step3, /Use `window_days` `14`/);
    assert.match(step3, /read on ship day \+ 15/);
    assert.match(step3, /`compare` rejects a window that ends in the future/);
    assert.match(step3, /If ship day \+ 15 has not passed, do not send `window_days` `14`/);
    assert.match(step3, /If that 14-day compare still has denominator unique users under 200/);
    assert.match(step3, /say that you lowered them/);
    assert.match(step3, /`rule\.min_denominator` and `rule\.min_goal_events`/);
    assert.match(step3, /Do not use `window_days` `28` unless ship day \+ 29 has already passed/);
    assert.doesNotMatch(step3, /`window_days` `14` or `28`/);
  });

  it('calls overview events the top events and sends the full list to properties', () => {
    const discovery = skill.split('### Event discovery')[1].split('## Step 2b')[0];
    const step2b = skill.split('## Step 2b')[1].split('## Step 3')[0];
    for (const section of [discovery, step2b]) {
      assert.match(section, /the `events` list is the top events/i);
      assert.match(section, /not the full event list/);
      assert.match(section, /for the full list, use `properties`/i);
    }
    assert.match(discovery, /`properties` \(Pro\)/);
    assert.doesNotMatch(skill, /every top event/);
    assert.doesNotMatch(skill, /lists every event/);
    assert.doesNotMatch(skill, /every event/);
  });
});
