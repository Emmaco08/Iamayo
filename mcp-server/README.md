# Vercel & Neon MCP Server

Custom Model Context Protocol (MCP) server for interacting with **Vercel** and **Neon** APIs.

## Setup

1. Install dependencies and build:
   ```bash
   npm install
   npm run build
   ```
2. Configure `.env` (gitignored; see `.env.example`):
   ```env
   VERCEL_TOKEN=...
   VERCEL_TEAM_ID=
   NEON_API_KEY=...
   ```

## Available Tools

### Vercel
- `vercel_list_projects`
- `vercel_get_project`
- `vercel_list_deployments`
- `vercel_get_deployment`
- `vercel_list_env_vars`
- `vercel_set_env_var`

### Neon
- `neon_list_projects`
- `neon_get_project`
- `neon_create_project`
- `neon_list_branches`
- `neon_create_branch`
- `neon_list_databases`
- `neon_get_connection_uri`

## MCP Client Configuration

Add this to your MCP client config (e.g. Claude Desktop, Cursor, or Gemini CLI):

```json
{
  "mcpServers": {
    "vercel-neon": {
      "command": "node",
      "args": ["/home/antigravity/Emmaco08/Iamayo/mcp-server/dist/index.js"]
    }
  }
}
```
