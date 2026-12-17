# Agent instructions

This repository publishes the Agent Analytics skills and the Claude Code and Cursor plugin manifests. It does not contain the product app, the CLI, or the tracker.

- `skills/agent-analytics/` is the operating skill for setup, reads, experiments, and the paid-tier handoff.
- `skills/agent-analytics-growth/` is the entry point for finding where a site loses signups.
- `skills/agent-analytics-autoresearch/` is the structured growth-variant loop. The MCP server does not serve it.
- `.claude-plugin/plugin.json` is the Claude Code plugin manifest. `.cursor-plugin/plugin.json` is the Cursor plugin manifest. `mcp.json` and `.mcp.json` both point at `https://mcp.agentanalytics.sh/mcp`.

When editing the operating skill, the growth skill, or the README, keep the official CLI pin already used there (`@agent-analytics/cli@0.5.44`). The autoresearch skill collects snapshots with the Agent Analytics MCP tools and does not call the CLI or download a binary. Prefer the Agent Analytics MCP tools when a session has them. Otherwise use the CLI commands the skill already names. Do not add product behavior the skills do not describe.

After editing skills, the README, or a plugin manifest, run `node --test test/*.mjs`.
