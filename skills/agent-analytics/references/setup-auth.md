# Setup and auth reference

Use this file only when the compact skill needs more detail for the hosted MCP connection, Demo, access level, device flow, or the paid-tier handoff.

## Hosted MCP

Agents connect only through `https://mcp.agentanalytics.sh/mcp`.

Browser sign-in is OAuth 2.1 with PKCE. The client opens browser approval and waits for the callback. Do not choose device flow only because an agent is running the shell. Headless and mobile agents use OAuth 2.0 Device Flow (RFC 8628).

Do not replace the MCP tools with raw HTTP, local binaries, or repo-local scripts. Do not ask for an API key.

```text
https://mcp.agentanalytics.sh/mcp
```

Claude Code: `claude mcp add agent-analytics --transport http https://mcp.agentanalytics.sh/mcp`.

Cursor and Claude Code plugins in this repo point at the same URL (`mcp.json` and `.mcp.json`). `npx skills add agent-analytics/skills` installs skill files. It does not connect the agent. The agent still connects at `https://mcp.agentanalytics.sh/mcp`.

## Try with demo data

On the OAuth sign-in screen, **Try with demo data** needs no account or API key. The session seeds `agentanalytics-demo`. All 39 registered MCP tools are callable. Reads are unmetered (`{ demo: true, metered: false }`). Write and mutation calls (`create_project`, `set_project_context`, `append_project_annotation`, `create_experiment`, `update_experiment`, `delete_experiment`, `erase_subject`, `growth_audit`) return stateless synthetic responses (`demo: true`, `persisted: false`) and do not mutate shared demo data. Treat Demo numbers as practice data.

## Browser approval first

For Claude Code, Codex, Cursor, and local agent runtimes, start with OAuth 2.1 and PKCE:

```text
session_info
create_project with name my-site
list_projects
properties with project my-site and days 7
```

When the project already exists, skip `create_project`. `create_project` returns the tracking snippet. Install that snippet. The tracker sends events.

## Access level

Request the lowest level that fits. Read is the default. Request manage only when the user asked to change data or erase someone. Name the project on the read grant. When the account has no project yet, or the user asks to create one, approve admin with All projects and no single project, call `create_project`, then use read or manage for normal work. Creating a project needs admin with All projects. Context, annotations, experiments, feedback and replay writes need manage. A 404 on another project means the session is limited to its granted project. `session_info` shows the granted project and level; `legacy` means an older all-projects session. `project` is null when the grant covers all projects. A one-project session fills that project when a later call omits it. Erasure still runs only when the user explicitly asked to delete a person. Erasure needs manage or admin. That level grants `erasures:write`. A read session gets 403 `FORBIDDEN_SCOPE`.

## Device flow

Use RFC 8628 Device Flow for Paperclip, OpenClaw, issue-based or headless runtimes, or when the browser callback cannot resume you. This is OAuth 2.0 Device Flow:

1. Connect to `https://mcp.agentanalytics.sh/mcp` and start the device flow the server offers. When the account has no project yet, or the user asks to create one, approve admin with All projects and no single project, then call `create_project`, then continue at read or manage.
2. Send the user the verification URL and the user code.
3. Wait until the user approves in the browser.
4. Call `session_info` and continue with project setup and verification.

Do not ask for an API key. Do not ask the user to paste a token. Never commit tokens.

## Paid-tier handoff

Run the requested read first.

If a tool returns `PRO_REQUIRED` or a free-tier read cap, use the `payment` handoff in the error's structured content. Send the human that link; do not open checkout or pay. The link confirms the signed-in account. Keep the original tool call and private analysis context in the agent session. After the user confirms upgrade, call `get_agent_analytics_usage_limits` to verify the plan, then retry the blocked tool call.
