# Contributing to @curatedmcp/mcp

Thanks for your interest in contributing! This is a small, read-only catalog
server — contributions that keep it simple and reliable are most welcome.

## Getting started

```bash
git clone https://github.com/oneprofile-dev/curatedmcp-catalog-mcp.git
cd curatedmcp-catalog-mcp
npm install
npm run build
```

## Development workflow

```bash
npm run dev             # ts-node src/index.ts — fast iteration
npm run build           # compile TypeScript → dist/
npm start               # run as MCP server (connect via stdin)
```

## What we accept

- Bug fixes with a clear repro case
- Improved error messages for malformed catalog queries
- Tests (the project doesn't have a suite yet — a first one is welcome)

## What we don't accept (yet)

- Write access to the catalog — this server is intentionally read-only
  (`search_mcp_catalog`, `get_mcp_server_details`,
  `check_mcp_server_verified`) and requires no account or API key; that's
  load-bearing for how it's listed on registries
- Additional runtime dependencies beyond what's needed to call CuratedMCP's
  own catalog API

## Pull request checklist

- [ ] `npm run build` passes
- [ ] Smoke test: `echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1"}}}' | node dist/index.js` exits cleanly
- [ ] Description explains the *why*, not just the what

## License

MIT — your contributions will be released under the same license.
