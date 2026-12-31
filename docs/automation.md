# CLI and MCP

Hiko exposes organization-scoped machine interfaces through its existing Cloudflare Worker. The CLI's HTTP adapter and the MCP tools share `@hiko/automation-contract` and the same Effect business operations. Link writes retain validation, audit records, cache invalidation and version conflict checks. Machine responses contain data objects; browsers receive the same changes through sync.

## Authentication and organization scope

Create an API key on the organization's **Settings → API keys** page. Configure the management origin, organization ID and key together. Keys cannot select another organization or grant permissions beyond their saved scopes. Each request checks the authoritative key's expiration, revocation and organization binding and uses the existing API key rate limit.

Browser cookies do not authenticate these machine interfaces. MCP and automation routes are available only on the configured management host; short domains and unknown hosts do not expose them. Native clients may omit `Origin`; browser callers must use the management origin. OAuth browser authorization is not part of this version.

| CLI command                   | MCP tool        | Required scope   |
| ----------------------------- | --------------- | ---------------- |
| `whoami`                      | `whoami`        | `links:read`     |
| `links list`                  | `list_links`    | `links:read`     |
| `links get ID`                | `get_link`      | `links:read`     |
| `links create`                | `create_link`   | `links:write`    |
| `links update ID --version N` | `update_link`   | `links:write`    |
| `links delete ID`             | `delete_link`   | `links:write`    |
| `domains list`                | `list_domains`  | `domains:read`   |
| `analytics`                   | `get_analytics` | `analytics:read` |

Click-based link sorting also requires `analytics:read`. Domain writes, membership administration and key management remain management operations. Passwords are write-only, and domain responses omit provider ownership credentials.

## CLI

Build and run from the repository:

```sh
pnpm install
pnpm build:cli
pnpm cli --help
pnpm cli login --url https://hiko.example --organization ORGANIZATION_ID --token-stdin < ./api-key.txt
pnpm cli whoami --json
pnpm cli domains list --json
pnpm cli links list --search docs --page-size 25 --json
pnpm cli links create --file ./link.json --json
pnpm cli links get LINK_ID --json
pnpm cli links update LINK_ID --version 1 --file ./link.json --json
pnpm cli analytics --range 7d --tz UTC --json
pnpm cli links delete LINK_ID --json
pnpm cli logout
```

The built `apps/cli/dist/index.mjs` is an executable Node ESM bundle; Node 26 or later is required. The workspace package defines the `hiko` binary but remains private and is not published to npm.

A create or update document uses the existing link input:

```json
{
  "domainId": "DOMAIN_ID",
  "destination": "https://example.com/article",
  "slug": "article",
  "title": "An article",
  "tags": ["docs"]
}
```

Use `--stdin` instead of `--file` to read JSON from standard input. Updates require the current `version` from `get`; a conflict returns `VERSION_CONFLICT` without retrying. Both `domainId` and `destination` are required for an update. Omitted optional values preserve current fields. Empty title/note strings, an empty tags array, an empty geo object and supported `null` values clear those fields. Link IDs and slugs remain strings, including numeric-looking values.

Use `--profile NAME` for separate saved connections. Explicit options override `HIKO_URL` and `HIKO_ORGANIZATION_ID`, which override saved profile settings; `HIKO_TOKEN` supplies an ephemeral credential for automation. A saved key is never reused with a different origin or organization. Origins require HTTPS, with HTTP allowed only for loopback development. Credential files use private permissions and atomic writes. `login` validates the key before saving; `logout` clears the local profile and does not revoke a potentially shared organization API key. Revoke keys through the management page.

The executable's `--json` writes only JSON to stdout. When invoking it through pnpm in a script, use `pnpm --silent cli … --json` to suppress pnpm's own banner. Failures go to stderr and set a nonzero exit code. Requests have a timeout, reject redirects and do not send browser cookies. Mutations are never automatically retried after a failure or lost response; inspect current state before retrying an uncertain write.

## MCP

Use the organization's endpoint with Streamable HTTP and an API key:

```json
{
  "mcpServers": {
    "hiko": {
      "url": "https://hiko.example/api/organizations/ORGANIZATION_ID/mcp",
      "headers": {
        "Authorization": "Bearer <organization-api-key>"
      }
    }
  }
}
```

The exact configuration format depends on the MCP client. The official SDK serves current requests and its stateless legacy transport. A fresh server is created per authenticated request, with no protocol state stored in a Durable Object. The SDK loads only on MCP requests. Tool annotations describe behavior; server scopes and canonical business authorization enforce permission on every invocation. JSON and structured tool results use the same contract as the CLI. Requests are limited to 64 KiB, including JSON overhead. Batch requests are rejected before tool dispatch, so one authenticated request cannot multiply the API key's rate-limit allowance.

## Machine HTTP protocol

Send `POST /api/organizations/ORGANIZATION_ID/automation/OPERATION`, where `OPERATION` is a tool name from the table above. Supply `Authorization: Bearer …` and `Content-Type: application/json`; the JSON body is the operation input. Reads also use POST. For example, `list_links` accepts `{ "search": "docs", "page": 1, "pageSize": 25 }`, and `get_link` accepts `{ "id": "LINK_ID" }`.

Responses contain the operation's direct output. Link lists return summaries; use `get_link` for complete editable fields. Errors are `{ "error": { "code": "…", "message": "…" } }` with an appropriate HTTP status. All machine responses are `Cache-Control: no-store`. Analytics retains the existing time-zone, retention and bot-filter semantics; missing provider credentials return an unavailable report rather than evidence of zero traffic.

## Validation boundaries

Run `pnpm typecheck`, `pnpm lint`, `pnpm format:check` and `pnpm build`. The build includes the standalone CLI bundle. Local Worker acceptance should cover both transports, key revocation and expiration, organization and host isolation, read-only keys, version conflicts, CLI profiles and the existing management flow. Local D1 and workerd proof does not establish production Analytics Engine behavior or onboarding in third-party MCP clients.
