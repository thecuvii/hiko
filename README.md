# Hiko

A self-hosted link shortener for teams, running entirely on Cloudflare Workers.

- **Links:** custom slugs, expiry, passwords, tags, UTM templates, QR codes, social previews, bulk edits, and CSV/JSON import and export.
- **Routing:** separate destinations for iOS, Android and individual countries.
- **Domains:** your Cloudflare domains, path prefixes such as `example.com/go/*`, and external domains through Cloudflare for SaaS.
- **Analytics:** clicks, unique visitors, referrers, locations, devices and UTM values, with bots excluded by default. Raw IP addresses are never stored.
- **Teams:** organizations, four roles, invitations, audit log and shareable reports.
- **Automation:** REST API, CLI and MCP server, using scoped API keys.

## Quick start

Requires Node.js 26+ and pnpm.

```bash
git clone https://github.com/thecuvii/hiko.git
cd hiko
pnpm install
pnpm setup:local
pnpm dev
```

Open <http://localhost:3000>, then choose **Devtools → Set up demo** to sign in to a workspace with sample data.

## Deploy

Hiko needs a Cloudflare account on the Workers Paid plan and a domain for the management app. Follow the [deployment guide](docs/deployment.md).

## Documentation

- [Deployment, domains and image uploads](docs/deployment.md)
- [REST API](docs/api.md)
- [CLI and MCP](docs/automation.md)
- [Analytics](docs/analytics.md)
- [Architecture](docs/architecture.md)
- [Backup and recovery](docs/recovery.md)

## Development

```bash
pnpm check      # format, lint and types
pnpm test       # unit and Workers tests
pnpm test:e2e   # Playwright
```

Built with TanStack Start, Elysia, Effect, Better Auth, Drizzle, StyleX and Base UI.

## License

[AGPL-3.0](LICENSE)
