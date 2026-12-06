import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const VERCEL_API_BASE = "https://api.vercel.com";
const NEON_API_BASE = "https://console.neon.tech/api/v2";

function getVercelToken(): string {
  const token = process.env.VERCEL_TOKEN;
  if (!token) {
    throw new Error("VERCEL_TOKEN is not set in environment or .env");
  }
  return token;
}

function getNeonApiKey(): string {
  const key = process.env.NEON_API_KEY;
  if (!key) {
    throw new Error("NEON_API_KEY is not set in environment or .env");
  }
  return key;
}

async function vercelRequest(
  endpoint: string,
  options: RequestInit = {},
  teamId?: string
): Promise<unknown> {
  const url = new URL(`${VERCEL_API_BASE}${endpoint}`);
  const effectiveTeamId = teamId || process.env.VERCEL_TEAM_ID;
  if (effectiveTeamId) {
    url.searchParams.set("teamId", effectiveTeamId);
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${getVercelToken()}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const text = await res.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  if (!res.ok) {
    throw new Error(
      `Vercel API error (${res.status} ${res.statusText}): ${JSON.stringify(data)}`
    );
  }
  return data;
}

async function neonRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<unknown> {
  const res = await fetch(`${NEON_API_BASE}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${getNeonApiKey()}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const text = await res.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  if (!res.ok) {
    throw new Error(
      `Neon API error (${res.status} ${res.statusText}): ${JSON.stringify(data)}`
    );
  }
  return data;
}

function jsonContent(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

const server = new McpServer({
  name: "iamayo-vercel-neon-mcp",
  version: "1.0.0",
});

// ==================== VERCEL TOOLS ====================

server.tool(
  "vercel_list_projects",
  "List Vercel projects for the authenticated user or team",
  {
    limit: z.number().int().min(1).max(100).optional().describe("Max projects to return"),
    teamId: z.string().optional().describe("Optional Vercel team ID"),
  },
  async ({ limit, teamId }) => {
    const query = limit ? `?limit=${limit}` : "";
    const data = await vercelRequest(`/v9/projects${query}`, {}, teamId);
    return jsonContent(data);
  }
);

server.tool(
  "vercel_get_project",
  "Get details for a specific Vercel project by ID or name",
  {
    idOrName: z.string().describe("Vercel project ID or name"),
    teamId: z.string().optional().describe("Optional Vercel team ID"),
  },
  async ({ idOrName, teamId }) => {
    const data = await vercelRequest(
      `/v9/projects/${encodeURIComponent(idOrName)}`,
      {},
      teamId
    );
    return jsonContent(data);
  }
);

server.tool(
  "vercel_list_deployments",
  "List recent Vercel deployments, optionally filtered by project or state",
  {
    projectId: z.string().optional().describe("Filter by project ID"),
    limit: z.number().int().min(1).max(100).optional().describe("Max deployments to return"),
    state: z
      .enum(["BUILDING", "ERROR", "INITIALIZING", "QUEUED", "READY", "CANCELED"])
      .optional()
      .describe("Filter by deployment state"),
    teamId: z.string().optional().describe("Optional Vercel team ID"),
  },
  async ({ projectId, limit, state, teamId }) => {
    const params = new URLSearchParams();
    if (projectId) params.set("projectId", projectId);
    if (limit) params.set("limit", String(limit));
    if (state) params.set("state", state);
    const qs = params.toString() ? `?${params.toString()}` : "";
    const data = await vercelRequest(`/v6/deployments${qs}`, {}, teamId);
    return jsonContent(data);
  }
);

server.tool(
  "vercel_get_deployment",
  "Get status and details for a specific Vercel deployment",
  {
    idOrUrl: z.string().describe("Deployment ID or URL"),
    teamId: z.string().optional().describe("Optional Vercel team ID"),
  },
  async ({ idOrUrl, teamId }) => {
    const data = await vercelRequest(
      `/v13/deployments/${encodeURIComponent(idOrUrl)}`,
      {},
      teamId
    );
    return jsonContent(data);
  }
);

server.tool(
  "vercel_list_env_vars",
  "List environment variables configured on a Vercel project",
  {
    idOrName: z.string().describe("Vercel project ID or name"),
    teamId: z.string().optional().describe("Optional Vercel team ID"),
  },
  async ({ idOrName, teamId }) => {
    const data = await vercelRequest(
      `/v9/projects/${encodeURIComponent(idOrName)}/env`,
      {},
      teamId
    );
    return jsonContent(data);
  }
);

server.tool(
  "vercel_set_env_var",
  "Create or upsert an environment variable on a Vercel project",
  {
    idOrName: z.string().describe("Vercel project ID or name"),
    key: z.string().describe("Environment variable name"),
    value: z.string().describe("Environment variable value"),
    target: z
      .array(z.enum(["production", "preview", "development"]))
      .default(["production", "preview", "development"])
      .describe("Deployment targets"),
    type: z
      .enum(["plain", "encrypted", "sensitive"])
      .default("encrypted")
      .describe("Variable storage type"),
    teamId: z.string().optional().describe("Optional Vercel team ID"),
  },
  async ({ idOrName, key, value, target, type, teamId }) => {
    const data = await vercelRequest(
      `/v10/projects/${encodeURIComponent(idOrName)}/env?upsert=true`,
      {
        method: "POST",
        body: JSON.stringify({ key, value, target, type }),
      },
      teamId
    );
    return jsonContent(data);
  }
);

// ==================== NEON TOOLS ====================

server.tool(
  "neon_list_projects",
  "List all Neon Postgres projects",
  {
    org_id: z.string().optional().describe("Optional Neon organization ID (defaults to NEON_ORG_ID env)"),
    limit: z.number().int().min(1).max(100).optional().describe("Max projects to return"),
  },
  async ({ org_id, limit }) => {
    const params = new URLSearchParams();
    const effectiveOrg = org_id || process.env.NEON_ORG_ID;
    if (effectiveOrg) params.set("org_id", effectiveOrg);
    if (limit) params.set("limit", String(limit));
    const qs = params.toString() ? `?${params.toString()}` : "";
    const data = await neonRequest(`/projects${qs}`);
    return jsonContent(data);
  }
);

server.tool(
  "neon_get_project",
  "Get details for a specific Neon project",
  {
    projectId: z.string().describe("Neon project ID"),
  },
  async ({ projectId }) => {
    const data = await neonRequest(`/projects/${encodeURIComponent(projectId)}`);
    return jsonContent(data);
  }
);

server.tool(
  "neon_create_project",
  "Create a new Neon Postgres project",
  {
    name: z.string().optional().describe("Project name"),
    org_id: z.string().optional().describe("Optional Neon organization ID (defaults to NEON_ORG_ID env)"),
    region_id: z.string().optional().describe("Neon region ID (e.g. aws-us-east-1)"),
    pg_version: z.number().int().optional().describe("Postgres major version (e.g. 16, 17)"),
  },
  async ({ name, org_id, region_id, pg_version }) => {
    const project: Record<string, unknown> = {};
    if (name) project.name = name;
    const effectiveOrg = org_id || process.env.NEON_ORG_ID;
    if (effectiveOrg) project.org_id = effectiveOrg;
    if (region_id) project.region_id = region_id;
    if (pg_version) project.pg_version = pg_version;

    const data = await neonRequest("/projects", {
      method: "POST",
      body: JSON.stringify({ project }),
    });
    return jsonContent(data);
  }
);

server.tool(
  "neon_list_branches",
  "List branches in a Neon project",
  {
    projectId: z.string().describe("Neon project ID"),
  },
  async ({ projectId }) => {
    const data = await neonRequest(
      `/projects/${encodeURIComponent(projectId)}/branches`
    );
    return jsonContent(data);
  }
);

server.tool(
  "neon_create_branch",
  "Create a new branch in a Neon project",
  {
    projectId: z.string().describe("Neon project ID"),
    name: z.string().optional().describe("Branch name"),
    parent_id: z.string().optional().describe("Parent branch ID"),
  },
  async ({ projectId, name, parent_id }) => {
    const branch: Record<string, unknown> = {};
    if (name) branch.name = name;
    if (parent_id) branch.parent_id = parent_id;

    const data = await neonRequest(
      `/projects/${encodeURIComponent(projectId)}/branches`,
      {
        method: "POST",
        body: JSON.stringify({ branch }),
      }
    );
    return jsonContent(data);
  }
);

server.tool(
  "neon_list_databases",
  "List databases in a Neon project branch",
  {
    projectId: z.string().describe("Neon project ID"),
    branchId: z.string().describe("Neon branch ID"),
  },
  async ({ projectId, branchId }) => {
    const data = await neonRequest(
      `/projects/${encodeURIComponent(projectId)}/branches/${encodeURIComponent(branchId)}/databases`
    );
    return jsonContent(data);
  }
);

server.tool(
  "neon_get_connection_uri",
  "Get the Postgres connection URI for a Neon project database and role",
  {
    projectId: z.string().describe("Neon project ID"),
    database_name: z.string().default("neondb").describe("Database name"),
    role_name: z.string().default("neondb_owner").describe("Role name"),
    branch_id: z.string().optional().describe("Optional branch ID"),
    pooled: z.boolean().optional().describe("Whether to return a pooled connection URI"),
  },
  async ({ projectId, database_name, role_name, branch_id, pooled }) => {
    const params = new URLSearchParams({ database_name, role_name });
    if (branch_id) params.set("branch_id", branch_id);
    if (pooled !== undefined) params.set("pooled", String(pooled));

    const data = await neonRequest(
      `/projects/${encodeURIComponent(projectId)}/connection_uri?${params.toString()}`
    );
    return jsonContent(data);
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("iamayo-vercel-neon-mcp server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error starting MCP server:", err);
  process.exit(1);
});
