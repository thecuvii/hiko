# Architecture

```text
nitro.config.ts                  Deployment presets and Cloudflare bindings
src/server/entry.ts              TanStack Start Web Request entry
src/server/request.server.ts     Host dispatch, authorization and redirects
src/server/cron.cf.ts            Nitro Cloudflare scheduled hook
src/server/api.server.ts         Elysia API, validation and cookie-mutation CSRF checks
src/modules/api/create-api-client.ts  Shared typed Eden client for application consumers
src/modules/automation/         Organization-scoped machine operations and HTTP adapter
src/modules/mcp/                Stateless MCP adapter
packages/automation-contract/   Shared machine input and output schemas
apps/cli/                       Standalone Node CLI
src/routes/                      Page routes and loaders
src/modules/auth/                Better Auth, Actor and server authorization
src/modules/organizations/       Organizations, members, bootstrap and invites
src/modules/links/               Link services, D1 repository, transfer and UI
src/modules/domains/             Domain lifecycle, D1 repository and providers
src/modules/analytics/           Analytics service and Analytics Engine adapter
src/modules/notifications/       Resend / Cloudflare / local mail adapters
src/modules/api-keys/            Organization API keys
src/modules/audit/               Product audit records
src/server/                      D1 assembly, Effect Layers, identity and REST
src/components/ui/              Business-agnostic Base UI parts (components)
src/components/icons/           18px icon set drawn on one grid (components)
src/components/charts/          Sparkline, bar list, compare table and time series, each with a table view
src/components/layout/          Page and section layout parts (components)
src/modules/catalog/            Development catalog of components and blocks at /ui
src/styles/                     Tokens, breakpoints and global style utilities
```

Business functions return Effect, using Context services and typed errors. Effects run at Worker, API and Better Auth callback boundaries. Adapters wrap provider SDKs and promises in Effect. Elysia validates HTTP contracts; Effect Schema validates business inputs. Pure functions remain plain TypeScript.

UI follows Base UI composition. Components in `src/components` are business-agnostic parts with private styles and variants; callers adjust them only through `xstyle`. Blocks in `src/modules/<module>/blocks` are business-flavored parts at the same granularity: they take display data and children, expose variants and native props, and make no business decisions. Everything else in a module is a consumer: it reads hooks, decides what to show and assembles components and blocks, without styles of its own. Every component and block family has a `*.preview.tsx` beside it; `/ui` lays them out on a pan-and-zoom canvas, grouped by module, in development builds only. `oxlint` keeps components free of module imports, blocks free of data, router and hooks, and consumers free of styles.

## Host dispatch

Nitro's default Cloudflare `ASSETS` shortcut bypasses application Host dispatch. Hiko disables that shortcut and automatic static serving, using `HIKO_ASSETS` with `run_worker_first: true` to serve assets only on the management host. Short domains and unknown hosts cannot access the management app or its assets. Cron uses Nitro's `cloudflare:scheduled` hook.

## Short-link cache

Short-link resolution uses the optional `LINK_RESOLUTION_CACHE` KV binding as a cache in front of D1. A hit skips the D1 lookup; missing, malformed, expired or unavailable cache data falls back to D1. Only found links' redirect fields and their domain's fallback URL are cached in KV, never management notes or audit identities. Lookups that find no link (unknown short codes and paths, unknown hosts) are kept in the Workers Cache API instead: it is per data center and has no write quota, so scanners cannot use up KV writes, and its entries cannot be invalidated, only lapse. A hit on either skips D1; a miss costs one D1 read that also returns the domain's fallback and any earlier address. Password checks, expiry checks, destination selection and click recording still run on every visit; redirect responses remain `no-store`. Logs report the cache read as `hit`, `miss`, `disabled` or `unavailable` without logging keys or values.

Snapshots and misses are usable for 30 seconds from the start of their D1 read, even when a cache still serves an older value or a concurrent fill arrives late. Link writes invalidate the old, new and earlier addresses in KV after commit, deleting a domain with its links also invalidates their earlier addresses on other domains, and domain state and fallback changes write a domain-wide invalidation marker. Invalidation is best-effort and KV is eventually consistent: destination changes, revocation, password changes, a fallback change for unknown short codes, a domain that just started serving and a short code visited just before a link took it can remain stale during that window. This is not an immediate-revocation guarantee. KV failures never roll back a successful D1 write.
