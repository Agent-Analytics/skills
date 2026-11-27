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

  it('starts on the no-account demo with MCP first and CLI fallback', () => {
    assert.match(skill, /agentanalytics-demo/);
    assert.match(skill, /analytics_funnel/);
    assert.match(skill, /get_experiment/);
    assert.ok(skill.includes('npx --yes @agent-analytics/cli@0.5.44 --demo funnel agentanalytics-demo'));
    assert.ok(skill.includes('npx --yes @agent-analytics/cli@0.5.44 --demo experiments get exp_demo_signup_cta'));
  });

  it('never presents Pro reads as free', () => {
    assert.match(skill, /Pro: `query`, funnels, experiments, `errors`, and `vitals`/);
    assert.match(skill, /Free on all plans: `analytics_overview` \(CLI `stats`\), `compare`/);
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

  it('gives MCP paths for compare and the paid-tier handoff, with the CLI as fallback', () => {
    const step3 = skill.split('## Step 3')[1];
    assert.match(step3, /With the MCP tools: `compare` with `project`, `goal_event` \(the CTA event[^)]*\), `denominator_event` `page_view`, `ship_date` `YYYY-MM-DD`, and `window_days` `7`/);
    assert.ok(step3.indexOf('With the MCP tools') < step3.indexOf('npx --yes'));
    assert.match(skill, /call `account_usage` for the same human payment link/);
    const core = readFileSync(join(root, 'skills/agent-analytics/SKILL.md'), 'utf8');
    const setup = readFileSync(join(root, 'skills/agent-analytics/references/setup-auth.md'), 'utf8');
    assert.doesNotMatch(core, /compatibility: Requires npx/);
    assert.match(core, /If an MCP tool returns `PRO_REQUIRED`.*call `account_usage`/);
    assert.match(setup, /With the MCP tools: if a tool returns `PRO_REQUIRED`.*call `account_usage`/);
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
});
