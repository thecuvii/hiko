# Local recording workspace

Northstar Studio is a fictional creative team prepared for screenshots and screen recordings. It contains 32 links, four domain connections, six members including the demo owner, two pending email invitations, five UTM templates, domain check history, and a product activity log. The complete seed also includes three API key records, two link aliases, three invitation links, and three shared analytics reports with active, revoked, and expired examples.

The workspace manages three fictional destination brands: Northstar Studio (`northstar.example`) for studio and marketing pages, Orbit (`orbit.example`) for product, download, and documentation pages, and Fieldnotes (`fieldnotes.example`) for editorial content and events. Their demo icons reuse the SiteIcon component examples: Linear for Northstar, Zolplay for Orbit, and DeepSeek for Fieldnotes. These are visual placeholders and do not imply a relationship with those sites. The four short domains remain under Northstar Studio.

All brand destinations and short domains use the reserved `.example` namespace. Domain readiness, destination health, historical visits, and live traffic are simulated local demonstration data. They do not verify a Cloudflare connection or represent real visitors. Better Auth owns the local users, organization, memberships, and email invitation records. The fixture invitations send no email. API key and invitation link records have deliberately unusable token hashes; the seed never reveals or generates a usable credential.

## Prepare the workspace

1. Run `pnpm setup:local` to create the local secrets file and migrate local D1.
2. Run `pnpm dev` and open `http://localhost:3000`. The development configuration opts in to the exact `demo-northstar` workspace automatically.
3. Open **Devtools** and choose **Set up demo**. This creates the complete workspace and signs in through the normal Better Auth email OTP flow without entering a code. A fresh demo uses `alex@northstar.example`; an existing demo uses its current owner.
4. Use Devtools to switch between the owner, admin, editor, and viewer accounts when checking permissions. The server signs in and activates the demo workspace through Better Auth before issuing cookies; no session token or OTP is returned in the JSON response. The page reloads once under the new identity so query caches and the organization's synced store are replaced together.
5. For terminal preparation, run `pnpm seed:demo`. This calls the same local Devtools setup endpoint and leaves browser sign-in to the Devtools button. The command does not open or write a private SQLite file directly.

If port 3000 is already in use, set `APP_URL=http://localhost:3001` in the ignored `.env.local` file, run the development server on port 3001, and use `pnpm seed:demo --url http://localhost:3001`. The CLI accepts only a plain HTTP localhost origin and sends its exact origin to the server.

The seed is repeatable: it inserts missing fixture records and preserves existing demo edits and unrelated workspaces. It never resets the database, reassigns the demo owner, updates authored link fields, or backfills older fixture formats. Creation dates, expiry dates, and check history are relative to the first seed run; rerunning does not reset them. One typed fixture catalog defines the domains, links, UTM parameters, routing, lifecycle, and traffic profiles used by both the seed and demonstration analytics. Product records use typed Drizzle inserts in one atomic D1 batch.

Setup resolves identity and product conflicts before creating any records. An existing fixture ID owned by another workspace, a conflicting membership or invitation, or an occupied domain route stops setup without creating demo identities. Better Auth identity writes and the product batch are separate boundaries: an unexpected failure can leave incomplete identities. The workspace becomes ready only after the product batch succeeds, and simulated login is rejected until then. Running setup again completes the missing records. A failed repeat does not clear a workspace's previously completed state.

Invitation activity is tied to the two fixed fixture invitation IDs and uses each invitation's persisted sender and creation date. Reinviting the same email through the normal team flow does not produce another synthetic invitation audit entry.

Devtools is available only when the server runs in development, `APP_URL` uses HTTP localhost, and `LOCAL_DEMO_ORGANIZATION_ID` selects the exact demo workspace. Mutation requests also require the exact application origin. Production and other workspaces do not receive the Devtools actions. The feature uses the server's local D1 binding and makes no Cloudflare provider requests.

The local demonstration analytics provider is enabled separately from the seed through `LOCAL_DEMO_ORGANIZATION_ID`. With the development localhost configuration and the exact demo organization selected, charts, rankings, geography, and the live dashboard use the same local dataset. Other workspaces continue to use the regular analytics provider. A normal development session without analytics credentials continues to show analytics as unavailable.

Invented visits follow one deterministic half-minute schedule for both historical charts and live snapshots. Weekday patterns, campaign bursts, release pulses, and individual link trends give the daily curves different shapes; today's partial bucket uses the same schedule as earlier days. The pending beta invitation has no visits because its app domain has never been ready.

The dataset regenerates after UTC midnight as rolling demo history: link ages and campaign profiles are relative to the current UTC day, so earlier fixture rows may change. Generation and lifecycle cutoffs use UTC midnight, so restarting the server at another time on the same day preserves the generated events. The current clock only determines which visits are already visible. This simulated dataset does not provide durable historical analytics evidence.

The same exact local opt-in returns bundled SVG or PNG icons directly from the authorized favicon endpoint in both development and built previews. The three demo destination icons import the original Linear SVG, Zolplay PNG, and DeepSeek SVG used by [`SiteIconPreview`](../src/components/ui/site-icon/site-icon.preview.tsx). Their bytes are unchanged. Known sites and traffic sources also have bundled icons, including Google, Vercel, OpenAI, Claude, Product Hunt, X, LinkedIn, Gmail, GitHub, and Hacker News. The images need no static asset binding, redirects, or external favicon requests. They do not represent real traffic or verify the favicon provider. Asset provenance is recorded in [`src/assets/site-icons/README.md`](../src/assets/site-icons/README.md). Other hosts and organizations retain the normal favicon validation and provider behavior.

## Suggested recording sequence

| View           | Route                                          | Good details to show                                                            |
| -------------- | ---------------------------------------------- | ------------------------------------------------------------------------------- |
| Home           | `/org/demo-northstar`                          | Traffic, popular links, recent activity, expiring links, and destination issues |
| Links          | `/org/demo-northstar/links`                    | Search, campaign tags, creators, archived records, and expiry dates             |
| Launch details | `/org/demo-northstar/links/demo-link-launch`   | Social preview, notes, and Germany/Japan destination rules                      |
| App download   | `/org/demo-northstar/links/demo-link-download` | iOS and Android routing plus activity history                                   |
| Analytics      | `/org/demo-northstar/analytics`                | Trends, sources, countries, devices, campaigns, and drill-down filters          |
| Live traffic   | `/org/demo-northstar/live`                     | Map, traffic rate, recent visits, and link/source rankings                      |
| Domains        | `/org/demo-northstar/domains`                  | Two active connections, a paused event domain, and an app domain awaiting setup |
| Domain details | `/org/demo-northstar/domains/demo-domain-docs` | Thirty-day check history with a short recovered failure                         |
| Team           | `/org/demo-northstar/settings/members`         | Six team members, roles, email invitations, and invitation link states          |
| API keys       | `/org/demo-northstar/settings/api-keys`        | Read-only and write scopes, recent usage, and a revoked fixture key             |
| Activity log   | `/org/demo-northstar/settings/audit`           | Link creation, routing changes, archives, campaigns, and team activity          |

Use the healthy `go.northstar.example` domain when demonstrating creation or editing. The event domain is intentionally paused, and the app domain is intentionally pending with one beta invite link. Public download links live on the healthy go domain. `autumn-offer` has expired; `partner-kit` and `research-roundtable` are archived. `community`, `migration-guide`, and `winter-waitlist` demonstrate three different destination issues. These states support a fuller walkthrough without touching real infrastructure.

Domain reconciliation is deferred for the recording workspace, and automatic destination checks run only in production. Simulated fixture statuses stay stable during this local recording session until edited. `.wrangler`, `.env`, generated build output, and recording artifacts remain uncommitted.
