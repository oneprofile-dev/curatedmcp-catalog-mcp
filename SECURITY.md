# Security Policy

## Reporting a vulnerability

Email **sam@curatedmcp.com** with the details (a proof-of-concept helps).
Please don't open a public issue for anything exploitable — give us a chance
to ship a fix first. You'll get an acknowledgement within 2 business days and
a status update at least weekly until it's resolved. We'll credit you in the
release notes unless you'd rather stay anonymous.

## Supported versions

Only the latest published version of `@curatedmcp/mcp` on npm receives
security fixes.

## What this software does and doesn't touch

This server exposes CuratedMCP's public server catalog (`search_mcp_catalog`,
`get_mcp_server_details`, `check_mcp_server_verified`) over MCP. All three
tools are **read-only** against public catalog data:

- No account, no API key, no authentication required or accepted.
- No user data, file paths, or machine configuration is read, sent, or
  stored — only the catalog query you ask it to run.
- The only network egress is an HTTPS call to CuratedMCP's own catalog API
  to answer that query.

## Supply chain

- Published from this public repository — what's on npm is built from the
  source you can read here.
- `package-lock.json` is committed.
