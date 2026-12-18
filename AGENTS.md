# Agent instructions

This repository publishes the Agent Analytics skills and the Claude Code and Cursor plugin manifests. It does not contain the product app or the tracker.

- `skills/agent-analytics/` is the operating skill for setup, reads, experiments, and the paid-tier handoff.
- `skills/agent-analytics-growth/` is the entry point for finding where a site loses signups.
- `skills/agent-analytics-autoresearch/` is the structured growth-variant loop. The MCP server does not serve it.
- `.claude-plugin/plugin.json` is the Claude Code plugin manifest. `.cursor-plugin/plugin.json` is the Cursor plugin manifest. `mcp.json` and `.mcp.json` both point at `https://mcp.agentanalytics.sh/mcp`.

Agents connect only through the hosted MCP server at `https://mcp.agentanalytics.sh/mcp` (OAuth 2.1 with PKCE, and RFC 8628 Device Flow when a browser callback cannot finish). Do not add a shell analytics client, API keys, or REST query instructions to the skills or the README. The site tracking SDK (`tracker.js`, `data-aa-event`, `window.aa.track`, and related attributes) stays. `npx skills add agent-analytics/skills` is the skills installer, not an analytics client. Do not add product behavior the skills do not describe.

After editing skills, the README, or a plugin manifest, run `node --test test/*.mjs`.
