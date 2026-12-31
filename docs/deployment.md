# Deployment

Hiko runs as one Cloudflare Worker with D1, Analytics Engine, KV, R2, Durable Objects and Workers AI. The Node preset builds but returns 503 for business requests; it is not a deployment target yet.

`nitro.config.ts` is the only Cloudflare configuration source. `wrangler.json` is generated from it, so do not edit that file.

## 1. Create resources

```bash
pnpm cf:config
pnpm exec wrangler login
pnpm exec wrangler d1 create hiko-production
pnpm exec wrangler kv namespace create hiko-link-resolution
pnpm exec wrangler r2 bucket create hiko-link-images
```

## 2. Configure

Put your settings in `.env.deploy`, which Git ignores, or set them as build variables in CI. Environment variables win over the file.

```dotenv
DEPLOY_ACCOUNT_ID=
DEPLOY_APP_URL=https://links.example.com
DEPLOY_MAIL_FROM=noreply@example.com
DEPLOY_ADMIN_EMAILS=admin@example.com
DEPLOY_D1_ID=
DEPLOY_KV_ID=
DEPLOY_LINK_IMAGES_BUCKET=hiko-link-images
```

| Variable                    | Purpose                                                                    |
| --------------------------- | -------------------------------------------------------------------------- |
| `DEPLOY_ACCOUNT_ID`         | Cloudflare account ID                                                      |
| `DEPLOY_APP_URL`            | HTTPS origin of the management app; it cannot serve short links            |
| `DEPLOY_MAIL_FROM`          | A verified sender address                                                  |
| `DEPLOY_ADMIN_EMAILS`       | Comma-separated instance administrators, independent of organization roles |
| `DEPLOY_D1_ID`              | D1 database ID                                                             |
| `DEPLOY_KV_ID`              | Link cache namespace ID; empty to read D1 directly                         |
| `DEPLOY_LINK_IMAGES_BUCKET` | R2 bucket; empty to disable image uploads                                  |
| `DEPLOY_MAIL_PROVIDER`      | `cloudflare` (default) or `resend`                                         |
| `DEPLOY_WORKER_NAME`        | Defaults to `hiko`                                                         |
| `DEPLOY_D1_NAME`            | Defaults to `hiko-production`                                              |
| `DEPLOY_ANALYTICS_DATASET`  | Defaults to `hiko_clicks`                                                  |
| `DEPLOY_SAAS_ZONE_ID`       | SaaS zone for external domains; empty to disable                           |
| `DEPLOY_CNAME_TARGET`       | SaaS CNAME target; set together with the zone                              |

Do not add `routes` to the configuration. Deploying them can remove short domains that the application added; the preflight rejects them.

## 3. Add secrets

```bash
pnpm cf:config
pnpm exec wrangler secret put BETTER_AUTH_SECRET --env production
pnpm exec wrangler secret put VISITOR_HASH_SECRET --env production
pnpm exec wrangler secret put CF_API_TOKEN --env production
pnpm exec wrangler secret put CF_ANALYTICS_TOKEN --env production
# Image uploads:
pnpm exec wrangler secret put LINK_IMAGE_S3_ACCESS_KEY_ID --env production
pnpm exec wrangler secret put LINK_IMAGE_S3_SECRET_ACCESS_KEY --env production
# Resend:
pnpm exec wrangler secret put RESEND_API_KEY --env production
```

Use independent random values for the first two, not your local ones. `CF_API_TOKEN` manages domain bindings and needs Workers edit access, Workers Routes write and Zone read; external domains also need the [SaaS permissions](external-dns-acceptance.md#real-provider-prerequisites-and-cleanup). `CF_ANALYTICS_TOKEN` needs only Account Analytics Read.

## 4. Set up email

For Cloudflare, enable **Email Sending** and verify the sender domain; Email Routing alone cannot deliver login codes. For Resend, verify the sender domain there.

## 5. Deploy

Production builds require a clean Git worktree; `.env.deploy` does not count.

```bash
pnpm run deploy
```

This checks the configuration, builds, applies D1 migrations and uploads the Worker. A failed migration stops the upload, but applied migrations are not undone if the upload fails. After the first deployment, add the `DEPLOY_APP_URL` hostname as a Custom Domain under the Worker's **Domains & Routes**, then check `/health` and sign in.

To validate without publishing, or deploy from CI:

```bash
pnpm build:production
pnpm run deploy:dry-run
pnpm run deploy:prebuilt
```

In Workers Builds, set the `DEPLOY_*` settings as build variables, then use `pnpm build:production` as the build command and `pnpm run deploy:prebuilt` as the deploy command, on `main` only. The deployment token also needs D1 Edit. Preview branches need their own D1 database, secrets and `APP_URL`; never point them at production resources.

Back up D1 and R2 before upgrading. See [backup and recovery](recovery.md).

## Domain connections

**Same-account Cloudflare domain:** an instance administrator chooses **Cloudflare domain in this account** and enters the hostname. Hiko finds the most specific matching zone in the configured account, binds the hostname through Workers Custom Domains and checks HTTPS. Organization administrators without instance-admin access cannot assign arbitrary domains from the account.

**Same-account path prefix:** keep the existing site and add one `example.com/go/* → hiko` Route under the Worker's Domains & Routes. In Hiko, choose **Cloudflare path prefix in this account**, enter `example.com` and `/go`, then **Check now**. Hiko finds the zone automatically. Set the connection as default and create links. New links need no additional Cloudflare rules. The hostname must already use Cloudflare's proxy. DNS and TLS are inherited from the main site; no Custom Domain is created.

Path mode only reads Cloudflare routes and detects more-specific rules targeting another Worker or bypassing Workers. Hiko does not create or delete manual routes. After removing a Hiko connection, the instance operator must remove the Cloudflare route separately. Disabling a connection makes its short links return 404. Deployments omit `routes` to preserve existing wildcard rules.

Prefixes start with `/` and support multiple segments containing letters, numbers, underscores and hyphens. They are case-sensitive; trailing slashes are normalized. Overlapping prefixes or a whole-host connection cannot coexist on the same hostname. The domain repository applies this rule in its atomic insert statement across organizations and concurrent requests. Connection addresses cannot be edited. `/go/*` excludes `/go` and `/gopher/*`; `/go/` without a slug returns 404. Management pages remain exclusive to `APP_URL`.

**Route: Bound** means the Cloudflare API configuration matches, not that public traffic has been verified. Path-mode adapter readiness currently confirms API route-match and does not use an HTTPS challenge; real public traffic needs independent HTTP or browser proof. Production enables [`global_fetch_strictly_public`](https://developers.cloudflare.com/workers/configuration/compatibility-flags/#global-fetch-strictly-public), which routes same-zone `fetch()` through the public front door; SaaS readiness uses a public HTTPS ownership challenge. Verify `/go/.well-known/hiko-domain`, a real short link and the original homepage from a browser or external HTTP client. If traffic misses the route, inspect more-specific Routes, Redirect Rules and DNS proxy status.

**External DNS / other accounts:** first configure a Cloudflare for SaaS zone, fallback origin, CNAME target and route into this Worker. This is instance setup; an unverified hostname request does not reconfigure the whole zone.

Follow Cloudflare's [Worker as fallback origin](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/start/advanced-settings/worker-as-origin/) guide: a proxied, originless fallback record, a proxied CNAME target pointing to it, and a `*/*` route on the SaaS zone to the Worker. Prefer a dedicated zone; on a shared one, that route catches every hostname without a more specific route. Keep these routes out of `nitro.config.ts`. Unknown hosts never receive the management app.

After adding an exact subdomain, the UI shows:

1. A `_hiko-verify.<hostname>` TXT ownership record.
2. A CNAME to `DEPLOY_CNAME_TARGET`.
3. Any ownership/certificate validation records returned by Cloudflare.

The external-DNS option appears only when `DEPLOY_SAAS_ZONE_ID` and `DEPLOY_CNAME_TARGET` are configured. Custom Hostnames are created only after TXT verification; the setup instructions explain the 7-day deadline, and cron removes claims still unverified after it. The CNAME step can complete while HTTPS/certificate readiness is still pending. First SaaS activation requires explicit active hostname and certificate statuses from Cloudflare, followed by a matching HTTPS ownership challenge; missing statuses remain pending. New links require provider, DNS and TLS readiness. [External DNS acceptance](external-dns-acceptance.md) separates adapter checks, local Workers/D1 behavior and real-provider evidence. Checks run manually or through Cron. Only conclusive answers, such as an overriding route or a binding to another Worker, take a serving connection offline; transient Cloudflare API errors and failed HTTPS probes keep serving links, show a warning and retry in 5 minutes. A provider resource removed outside Hiko is found again by hostname or re-provisioned on the next check. Domain deletion persists a `deleting` state and any cleanup error; cron and the Retry deletion action finish interrupted cleanup with increasing retry delays up to one day. The detail page returns to the domain list when cleanup finishes. D1 leases serialize checks and deletion; interrupted operations recover after two minutes. Exact-hostname lookup recovers a resource when the API succeeds before its ID is saved. Same-account onboarding refuses to overwrite or remove another Worker's binding. External apex and wildcard domains are not supported in V1.

The default is always a serving domain. Pausing or deleting it hands the role to another serving connection; resuming one fills a vacant default. Example domains are excluded from readiness, default selection and provider checks. The server permits only deletion actions on them.

An external hostname cannot simply CNAME to an ordinary Worker Custom Domain; it needs the SaaS setup above. See [Cloudflare for SaaS setup](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/start/getting-started/).

## Preview image uploads

The browser uploads PNG, JPEG or WebP files up to 5 MiB directly to R2 through a five-minute signed PUT URL. `s3mini` runs only on the server; storage credentials never reach the browser. The server authorizes `links:write`, records the upload for the organization and signs the exact MIME type and length into the PUT URL, which is the only upload capability. Completion names the recorded upload, is accepted only within the same organization and the PUT URL's lifetime, claims the upload once, reads at most the first 256 KiB to check the object size, MIME type, raster signature and header dimensions (at most 8192 pixels per side), then copies with an ETag condition to a fresh public key and records a `link_image.published` audit entry. A temporary PUT URL cannot overwrite the published image. This is a header check, not full decoding, malware scanning or image transcoding. The browser also checks that its selected file can be decoded.

Uploads are disabled until `DEPLOY_LINK_IMAGES_BUCKET` and both `LINK_IMAGE_S3_*` secrets are set. Use bucket-scoped object read/write credentials. The Worker serves published images at `/link-images/` on the management origin from its private `LINK_IMAGES` binding, so revocation always applies.

Configure bucket CORS for the exact management origin with `PUT` and the `Content-Type` request header. Use separate buckets, credentials and origins for preview and production. Presigned uploads target the S3 API, not the public delivery endpoint. Uploaded images are public even when a link is password-protected; never upload private documents. The private-bucket Worker route permits only verified active `previews/` objects and GET/HEAD, never staged `pending/` objects; short and unknown hosts cannot serve images or the management application. Images are cached publicly for one hour, in browsers and the Worker's edge cache, and answer conditional requests with 304; they carry nosniff headers.

Failed uploads remove their staged and published objects at once. The five-minute maintenance job removes abandoned uploads, staged copies whose PUT URL has expired, and revoked images; a revoked upload is kept until its PUT URL has expired. Deleting an organization revokes its images immediately. To take one image down, run `UPDATE link_image_object SET state = 'revoked' WHERE key = 'previews/<id>.<ext>'` on the database; cached copies can be served for up to an hour. Published images otherwise stay after cancelling a draft or deleting a link, since other links may share them. Staged objects left by uploads from before this tracking existed are not known to the database; an R2 lifecycle rule that expires the `pending/` prefix after one day removes them, along with any staged object whose best-effort deletion failed.

The organization has a shared limit of about 20 started uploads per minute (Workers Rate Limiting, counted per Cloudflare location); completing an upload is not limited. Failed uploads keep the editor draft, report an inline error and can be retried with the same file. Saving and conflicting image controls are disabled during upload; title and description edits remain available and are preserved.
