# Hiko CLI

The CLI uses Hiko's management API. It requires Node.js 26 or newer and an organization API key. The package is private and is not published to npm.

From the repository root:

```sh
pnpm install
pnpm --filter @hiko/cli build
node apps/cli/dist/index.mjs --help
```

The package exposes the `hiko` executable when linked or installed. Examples below use that name; `node apps/cli/dist/index.mjs` runs the same executable directly.

## Authentication and profiles

Create an API key in Hiko settings with the scopes you need. Pipe it into login without placing it in shell arguments or shell history:

```sh
your-secret-manager read hiko-api-key | hiko login \
  --url https://hiko.example \
  --organization ORGANIZATION_ID \
  --profile work \
  --token-stdin
hiko whoami --profile work --json
```

`your-secret-manager` is a placeholder for your credential manager. Login verifies the key's organization and scopes before saving it. There is no email/password login and no `--token` argument.

Profiles live in `$XDG_CONFIG_HOME/hiko/config.json`, or `~/.config/hiko/config.json`. The directory uses mode `0700`, the file uses `0600`, and saves use a private lock and atomic rename. The default profile is `default`. A lock times out after five seconds; after an interrupted command, remove `config.json.lock` only after checking that no other Hiko CLI is running.

URL precedence is `--url`, `HIKO_URL`, then the saved profile. Organization precedence is `--organization`, `HIKO_ORGANIZATION_ID`, then the saved profile. `HIKO_TOKEN` overrides the saved token. A saved token is bound to both its origin and organization; overrides cannot silently send it elsewhere. Environment credentials can run without saving a profile. URLs must be HTTPS origins without paths, queries, fragments or embedded credentials. HTTP is allowed only for `localhost`, `127.0.0.0/8` or `[::1]`; redirects are refused.

```sh
hiko logout --profile work
```

Logout only removes the selected local profile. API keys may be shared by other integrations, so logout does not revoke them. Revoke a key in Hiko settings when needed. Unset `HIKO_TOKEN` separately.

## Links

```sh
hiko links list --profile work --search launch --status active --page 1 --page-size 25 --json
hiko links list --profile work --domain DOMAIN_ID --tags campaign --tags internal --sort newest --tz Asia/Shanghai
hiko links get LINK_ID --profile work --json
hiko links create --profile work --file link.json --json
hiko links update LINK_ID --profile work --version 3 --file link.json --json
hiko links delete LINK_ID --profile work --json
```

List accepts `--search`, `--domain`, `--creator`, `--status` (`all`, `active`, `expired`, `archived`), `--page`, `--page-size` (`25`, `50`, `100`), repeatable `--tags`, `--sort` (`newest`, `name`, `clicks`, `change`) and `--tz` (default `UTC`). Each tag argument is preserved verbatim, including commas.

Create and update accept exactly one of `--file PATH` or piped `--stdin`. Their JSON is a complete link input, with required `domainId` and `destination`:

```json
{
  "domainId": "DOMAIN_ID",
  "destination": "https://example.com/launch",
  "slug": "launch",
  "title": "Launch",
  "tags": ["campaign"]
}
```

Optional fields are `slug`, `title`, `note`, `tags`, `expiresAt` (Unix milliseconds or null), `password`, `ios`, `android`, `geo`, and `preview`. Consult the root API documentation for field constraints. Updates wrap the input with the positional ID and required `--version`; get the latest version from `links get`. A stale update returns `VERSION_CONFLICT` / HTTP 409 and is never retried automatically. Supply the current `domainId` and `destination` even when changing another field. Omitted optional fields retain the server's existing update behavior. Treat files containing destinations or passwords as private.

## Domains and analytics

```sh
hiko domains list --profile work --tz UTC --json
hiko analytics --profile work --range 7d --tz Asia/Shanghai --json
hiko analytics --profile work --range custom --from 2026-10-01 --to 2026-10-07 --tz UTC --link LINK_ID --json
```

Domain listing requires `domains:read`; domain management is not exposed. Analytics requires `analytics:read`. Range choices are `24h`, `3d`, `7d`, `30d`, `90d` or `custom`, with defaults `7d` and timezone `UTC`. Custom dates use `YYYY-MM-DD`. Filters include `--domain`, `--link`, `--referrer`, `--country`, `--device`, `--browser`, `--os`, `--utm-source`, `--utm-medium`, `--utm-campaign`, `--utm-term`, `--utm-content` and `--bots`. Use encoded UTM values returned by report breakdowns, including explicit missing-data values.

## Output and limits

`--json` prints only response data as one JSON object to stdout. Human output is formatted JSON with terminal control characters removed. Notices and errors go to stderr; a failed command exits with status 1. API keys are never printed. Server errors preserve their code and HTTP status. Inputs and responses are checked against the same TypeBox contracts used by the server.

Text and IDs are kept as strings, including `00123` and `1e4`. For text starting with a dash, use `--search=-value`. Boolean flags accept presence, `=true`, `=false` or `--no-FLAG`. Except for `--tags`, provide each option once.

JSON bodies and files are limited to 64 KiB; responses to 4 MiB; requests time out after 30 seconds. The CLI has no bulk/import/export or domain mutation commands. Server-side API key scopes, organization isolation, link versions and rate limits apply to every command.
