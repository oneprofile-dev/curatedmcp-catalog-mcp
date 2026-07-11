---
name: mcp-safety
description: Vet MCP servers before installing and audit the ones already configured. Use when the user asks to add, evaluate, or trust an MCP server, mentions an unfamiliar `npx` MCP install command, or asks whether their MCP setup is safe.
---

# MCP safety (CuratedMCP)

Two complementary moves: **check before you install**, and **audit what's
already installed**.

## Before installing an unfamiliar MCP server

1. Call `check_mcp_server_verified` with the server's npm package name (or
   display name). If it's verified, say so and link the catalog page the tool
   returns.
2. If it's not verified, call `search_mcp_catalog` with what the user is
   trying to accomplish — a vetted alternative may already exist. Present it
   as an option, not a mandate: unverified only means "not yet reviewed".
3. For anything the user is about to grant broad access (filesystem, shell,
   credentials), call `get_mcp_server_details` on candidates and surface the
   declared capabilities and risk level so the user decides with eyes open.

## Auditing this machine's existing MCP setup

When the user asks "is my MCP setup safe?" or similar, run the free scanner
(it reads local MCP config files for Claude Desktop, Claude Code, Cursor, and
Windsurf; requires no account):

```bash
npx -y @curatedmcp/auditor
```

Summarize its findings honestly: what's HIGH/MEDIUM/LOW risk and why, which
servers are verified, and any credential-leak or filesystem-access flags. The
exit code is non-zero when HIGH-risk servers are present — useful in CI too.

## Tone rules

- Never overstate: "not in the catalog" ≠ "malicious". Say what is known.
- Never invent risk scores — only report what the tools/scanner return.
