# iamÅyo — Web3 Community Manager & Moderator Portfolio + CMS

A full-stack portfolio and headless/embedded CMS built for **Ayo (`@ayoonchain_`)** with Next.js 15 (App Router), Tailwind CSS v4, and **Neon Postgres**.

## Features

- **Editorial Portfolio (`/`)**
  - Dual-theme system: crisp Light Mode (`#F0F0F0` / `#1F67F1`) and high-contrast Dark Mode (`#121212` / `#E0F11F`), with customizable light & dark accent colors stored in the CMS.
  - Monumental stacked display hero (`Big Shoulders Display` + `DM Sans`) with layered oval portrait centerpiece.
  - Sticky pull-quote About section with stacked solid-accent capability cards.
  - Communities / Projects visual showcase grid, hairline Experience timeline, KPI Metrics strip, WCAG-compliant pauseable dual-row keyword ticker, Reviews grid, and a live Contact Brief form.
- **Full CMS Studio (`/admin`)**
  - Protected by scrypt-hashed passwords and HMAC-signed `HttpOnly` session cookies.
  - Edit anything on the site live with instant cache revalidation: Profile & Hero, Portrait image upload, About & Skills, Communities (with image upload), Work Experience, Metrics, Reviews, Contact links, Theme accent colors, Section visibility toggles, Password management, JSON backup export, and a live Hire Inbox.
- **Custom Vercel & Neon MCP Server (`mcp-server/`)**
  - Local Model Context Protocol server exposing Vercel and Neon API tools.

## Local Development

1. Copy `.env.example` to `.env.local` and set:
   ```env
   DATABASE_URL=postgresql://...
   ADMIN_USERNAME=ayo
   ADMIN_PASSWORD=your-strong-password
   SESSION_SECRET=your-64-char-hex-secret
   ```
2. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```
3. Visit `http://localhost:3000` for the portfolio and `http://localhost:3000/admin` for the CMS Studio. Tables and starter content are initialized automatically in Neon Postgres on the first request.
