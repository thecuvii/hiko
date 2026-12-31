# Hiko

- One Cloudflare Worker, one D1 database, Analytics Engine for click analytics.
- TanStack Start + React; StyleX + Base UI. Keep UI minimal: visualization and motion must carry information, never decoration. Lazy-load heavy rendering such as WebGL, pause it when hidden, and honor reduced motion.
- Keep product copy and documentation in English. Use restrained spacing, alignment and responsive layouts; preserve user-authored content.
- Dashboard widgets meet the contract in [docs/dashboard-widgets.md](docs/dashboard-widgets.md), and every state is checked in the widget's workbench.
- Nitro owns deployment presets. Keep provider configuration in nitro.config.ts; wrangler.json is generated, never hand-edited or committed.
- App-owned server I/O and business operations use Effect. Run effects only at framework, SDK callback, or job boundaries. Keep pure functions plain.
- Organize by product module. Keep provider implementations inside their owning module. No global platform directory.
- One exported function or component per file, named in kebab-case after it. Server-only files end in `.server.ts`; query options live in `*.query.ts`. Private helpers used only by that export may stay beside it.
- Import across folders through the `@/` alias for `src`; only same-folder imports stay relative (`./`).
- Better Auth owns identity, organization, membership and email invitation tables. Authorization always checks organization membership or API key scope on the server.
- Never log OTPs, cookies, bearer tokens, IP addresses or private destination URLs. Use evlog for operational logs; persisted audit records belong to the product.
- Changes must preserve hostname/organization isolation. Unknown hosts must never receive the management application.
- Use pnpm, oxlint for linting and oxfmt for formatting. Validate with typecheck, lint, format:check and build; browser-check changed user flows.
- Do not write new tests. Delete existing tests that a change breaks instead of rewriting them.
- No backward compatibility: change schemas, routes and API fields freely, without redirects, backfills or legacy formats.
- Use scoped Conventional Commit messages. Do not commit secrets, generated builds, local databases or test artifacts.

## Runtime

The deployment target is Cloudflare. Node/Docker is a future adapter, not implemented by this version.
The node_server preset can build and boot, but intentionally returns 503 until Node adapters exist.
Keep Host dispatch before static assets; Nitro's default ASSETS shortcut must not expose management assets on short domains.
Provider integration tests must be distinguished from local mocks and Workers runtime tests.
Browsers read organization data through sync: D1 triggers record each change in `sync_change` (drizzle/0023_sync_triggers.sql), a per-organization Durable Object tells open tabs, and tabs pull through the authorized API. A migration that rebuilds a synced table must recreate its triggers. Pages render before the first sync, so synced readers report pending until it settles; a page that cannot, such as one showing a single record, renders its pending state while `useSyncPending()`. A loader cannot hold it: Back renders a cached match while its loader runs again. Tabs keep each organization's last read in IndexedDB across deploys; a change to what a sync page carries bumps `syncSnapshotVersion` (src/modules/sync/sync-snapshot.ts).
