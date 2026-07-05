#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const APP_URL = process.env.CURATEDMCP_APP_URL ?? "https://curatedmcp.com";

const server = new McpServer({
  name: "curatedmcp-catalog",
  version: "0.1.0",
});

interface CatalogEntry {
  slug: string;
  name: string;
  npm?: string;
}

interface CatalogResponse {
  servers: CatalogEntry[];
  count: number;
}

interface SearchServer {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  tags: string[];
  pricingType: string;
  averageRating: number;
  downloadCount: number;
}

interface SearchResponse {
  servers: SearchServer[];
  total: number;
}

interface ServerDetail {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  tags: string[];
  riskLevel: string;
  capabilities: string[];
  compatibleClients: string[];
  transportType: string;
  installCommand: string | null;
  githubUrl: string | null;
  verifiedAt: string | null;
  pricingType: string;
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${APP_URL}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`CuratedMCP API returned ${res.status} for ${path}`);
  }
  const body = (await res.json()) as { data?: T } & T;
  return (body.data ?? body) as T;
}

const searchCatalogSchema: z.ZodRawShape = {
  query: z.string().optional().describe("Free-text search — matches name, tagline, or tags"),
  category: z.string().optional().describe("Filter by category slug, e.g. 'developer-tools', 'databases'"),
  limit: z.number().int().min(1).max(25).optional().describe("Max results, default 10"),
};

const serverDetailsSchema: z.ZodRawShape = {
  slug: z.string().describe("The server's slug or id, e.g. 'github-mcp' — get this from search_mcp_catalog"),
};

const checkVerifiedSchema: z.ZodRawShape = {
  nameOrPackage: z.string().describe("Server display name or npm package name to check"),
};

server.registerTool(
  "search_mcp_catalog",
  {
    title: "Search the CuratedMCP catalog",
    description:
      "Search the CuratedMCP catalog of human-reviewed, risk-classified MCP servers by keyword and/or category. Use this before installing an unfamiliar MCP server to see if a vetted alternative already exists.",
    inputSchema: searchCatalogSchema,
  },
  async (args) => {
    const { query, category, limit } = args as { query?: string; category?: string; limit?: number };
    const params = new URLSearchParams();
    if (query) params.set("query", query);
    if (category) params.set("category", category);
    params.set("pageSize", String(limit ?? 10));

    const data = await fetchJson<SearchResponse>(`/api/servers?${params.toString()}`);
    const results = data.servers.map((s) => ({
      name: s.name,
      slug: s.slug,
      tagline: s.tagline,
      category: s.category,
      pricing: s.pricingType,
      rating: s.averageRating,
      installs: s.downloadCount,
      url: `${APP_URL}/marketplace/${s.slug}`,
    }));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ total: data.total, results }, null, 2),
        },
      ],
    };
  }
);

server.registerTool(
  "get_mcp_server_details",
  {
    title: "Get full details for one catalog server",
    description:
      "Fetch the full risk profile for a single MCP server in the CuratedMCP catalog: risk level, declared capabilities (file access, network egress, shell exec, etc.), compatible clients, transport type, and install command.",
    inputSchema: serverDetailsSchema,
  },
  async (args) => {
    const { slug } = args as { slug: string };
    const s = await fetchJson<ServerDetail>(`/api/servers/${encodeURIComponent(slug)}`);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              name: s.name,
              tagline: s.tagline,
              description: s.description,
              category: s.category,
              riskLevel: s.riskLevel,
              capabilities: s.capabilities,
              compatibleClients: s.compatibleClients,
              transportType: s.transportType,
              installCommand: s.installCommand,
              githubUrl: s.githubUrl,
              verified: s.verifiedAt !== null,
              pricing: s.pricingType,
              url: `${APP_URL}/marketplace/${s.slug}`,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

server.registerTool(
  "check_mcp_server_verified",
  {
    title: "Check if an MCP server is verified in the CuratedMCP catalog",
    description:
      "Quick lookup: given a server name or its npm package (e.g. '@org/some-mcp-server'), report whether it's in the CuratedMCP verified catalog. Useful right before running an unfamiliar `npx <package>` MCP server install command.",
    inputSchema: checkVerifiedSchema,
  },
  async (args) => {
    const { nameOrPackage } = args as { nameOrPackage: string };
    const data = await fetchJson<CatalogResponse>(`/api/catalog`);
    const needle = nameOrPackage.toLowerCase();
    const match = data.servers.find(
      (s) => s.name.toLowerCase() === needle || s.npm?.toLowerCase() === needle
    );

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            match
              ? { verified: true, slug: match.slug, name: match.name, npm: match.npm }
              : {
                  verified: false,
                  note: "Not found in the CuratedMCP verified catalog. This doesn't necessarily mean it's unsafe — it may just not have been reviewed yet.",
                },
            null,
            2
          ),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("curatedmcp-mcp fatal error:", err);
  process.exit(1);
});
