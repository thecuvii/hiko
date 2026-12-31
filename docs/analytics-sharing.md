# Read-only analytics sharing

Open **Analytics**, choose the report filters, then select **Share**. Owners and Admins can create, list, copy and revoke organization shares. Editors, Viewers and API keys cannot manage shares. The share list includes all reports shared by the current organization.

The dialog shows the server-validated scope before creation: all organization links, one domain, one link, or their intersection, plus the selected country, referrer, device, browser, operating system, five UTM dimensions and traffic filters. Domain and link identifiers must belong to the current organization. A selected link must belong to the selected domain.

The server fixes the exact start, end and time zone when the share is created. Relative ranges do not keep moving. Totals can change as late-arriving clicks enter Analytics Engine; this is a fixed query window, not a stored snapshot. The previous comparison period is excluded. Each share requires an expiration within 30 days. The stored scope and expiration are immutable; create another share to change them, and revoke the old one if needed.

Recipients open `/share/analytics` on the management host without signing in. They see aggregate clicks and visitors, a trend with chart/table views, top short-link labels and the standard breakdowns. Filters are displayed as read-only values. They cannot widen the report through URL or request parameters. Private destinations, internal titles/notes, organization/member identifiers, individual visits, change markers, keys and management navigation are not included in the public response.

The credential is a purpose-separated HMAC signature using `BETTER_AUTH_SECRET`, bound to the share ID and organization. It is carried in the URL fragment and the internal reader's POST body, never a server request path or query string. Authorized managers can copy an active URL again without persisting a bearer credential in D1. Rotating `BETTER_AUTH_SECRET` invalidates previously copied URLs; managers can copy newly signed URLs afterward.

Every public data request checks the D1 share record before querying analytics and again afterward, including when aggregate data comes from the internal analytics cache. Public HTML and data responses use `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`. The client also revalidates on mount, focus and every 15 seconds while visible, and hides expired reports using a clock. Revocation prevents subsequent reads; it cannot erase information a recipient already viewed or saved.

Shares stop returning data when revoked or expired. Missing credentials/records, unavailable analytics and empty reports have separate English states. If the selected domain or link is removed, or a selected link moves outside the selected domain, the report is unavailable. The complete fixed window must remain within Analytics Engine's 90-day retention; older windows become unavailable rather than silently returning partial totals.

Migration `0019_analytics_shares.sql` adds the organization-owned share table. Creation and revocation use D1 batches to write the business change and its audit record together. Host dispatch stays before application and static-asset routing: short and unknown hosts cannot serve the shared page, reader or management assets.

## Local acceptance boundary

Apply migrations only to the intended local worktree with `pnpm setup:local` or `pnpm db:migrate`. Build with `pnpm build`, then run the Worker locally with a matching `APP_URL` and port, for example:

```sh
APP_URL=http://localhost:3211 pnpm exec wrangler dev --local --port 3211 --inspector-port 0 --persist-to .wrangler/state --var APP_URL:http://localhost:3211
```

Without Analytics Engine query credentials, shares can still be created and revoked; recipients see **Report unavailable**. Development mail capture, local D1, synthetic SQL responses and browser checks do not establish real Analytics Engine ingestion/query, email delivery or production acceptance. No synthetic analytics mode is included in application code.
