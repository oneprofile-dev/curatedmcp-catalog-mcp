import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverPath = path.join(__dirname, "..", "dist", "index.js");

const transport = new StdioClientTransport({
  command: "node",
  args: [serverPath],
});

const client = new Client({ name: "smoke-test-client", version: "0.0.1" });
await client.connect(transport);

const tools = await client.listTools();
console.log("Tools:", tools.tools.map((t) => t.name));

const search = await client.callTool({
  name: "search_mcp_catalog",
  arguments: { query: "github", limit: 3 },
});
console.log("\nsearch_mcp_catalog(github):\n", search.content[0].text);

const verify = await client.callTool({
  name: "check_mcp_server_verified",
  arguments: { nameOrPackage: "this-definitely-does-not-exist-xyz" },
});
console.log("\ncheck_mcp_server_verified(nonsense):\n", verify.content[0].text);

await client.close();
process.exit(0);
