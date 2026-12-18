# Growth Loop Brief

## Target

- Project:
- Surface:
- Public URL:
- Local source file or copy source:
- Primary metric:
- Proxy metric:
- Guardrail metrics:
- Recommended experiment name:
- Variant shape:

```text
variants: control,candidate_1,candidate_2
goal: <primary_event>
proxy: <proxy_event>
```

## Product Truth

Describe what the product is, who it serves, and what must remain true in every candidate.

Include:

- core promise
- target audience
- strongest differentiator
- language the product should own
- claims the product can support
- claims the product should not make

## Audience

Primary audience:

-

Pain:

-

Desired action:

-

## Current Control

Headline:

```text

```

Subheadline:

```text

```

Primary CTA:

```text

```

Supporting copy:

```text

```

## Analytics Reads Or Data

List the MCP tool results, SQL queries, exports, or pasted data the agent should use before generating variants.

Agent Analytics snapshots come from the hosted MCP server at `https://mcp.agentanalytics.sh/mcp`. Sign-in is OAuth 2.1 with PKCE. When a browser callback cannot finish, use RFC 8628 Device Flow. Call these tools with `project` set to the project name. Record a failed call. Do not shell out and do not download a package.

- `get_project_context`
- `analytics_insights` with `period` `7d`
- `analytics_pages` with `type` `both`
- `analytics_funnel` with `since` `7d` and steps `page_view`, the proxy event, and the primary event
- `query` for the proxy event and again for the primary event (`metrics` `event_count` and `unique_users`, `date_from` `7d`)
- `list_experiments`

Other evidence (SQL, CSV, exports, or notes) can be pasted below.

## Live Data Snapshot

Summary:

-

Primary event:

-

Proxy event:

-

Guardrails:

-

Data limitations:

-

## Drift Constraints

Candidates must not:

-

Candidates should:

-

## Judging Rubric

Rank candidates by:

- specificity to this product
- clarity for the target audience
- likely primary-event intent
- preservation of product truth
- low competitor-sayable language
- fit with available analytics data
