import { Elysia, t } from 'elysia'
import { WebStandardAdapter } from 'elysia/adapter/web-standard'
import { Effect, Schema } from 'effect'
import type { RequestLogger } from 'evlog'
import { requireCookieSession } from './require-cookie-session.server'
import { assertSameOrigin } from './assert-same-origin.server'
import { readBoundedJson } from './read-bounded-json.server'
import { removeExamples } from '@/modules/organizations/remove-examples.server'
import { authorize } from '@/modules/auth/authorize.server'
import { AppError } from './app-error'
import { recordFailure } from './record-failure.server'
import { runWithServices } from './run-with-services.server'
import { runWithActor } from './run-with-actor.server'
import { readWorkspaceSession } from '@/modules/organizations/read-workspace-session.server'
import { acceptInviteLink } from '@/modules/organizations/accept-invite-link.server'
import { previewInviteLink } from '@/modules/organizations/preview-invite-link.server'
import { createInviteLink } from '@/modules/organizations/create-invite-link.server'
import { getRoster } from '@/modules/organizations/get-roster.server'
import { revokeInviteLink } from '@/modules/organizations/revoke-invite-link.server'
import { deleteOrganization } from '@/modules/organizations/delete-organization.server'
import { readLinks } from './read-links.server'
import { saveLink } from '@/modules/links/save-link.server'
import { deleteLink } from '@/modules/links/delete-link.server'
import { listLinkAliases } from '@/modules/links/list-link-aliases.server'
import { removeLinkAlias } from '@/modules/links/remove-link-alias.server'
import { bulkLinks } from '@/modules/links/bulk-links.server'
import { exportLinks } from '@/modules/links/transfer/export-links.server'
import { importLinks } from '@/modules/links/transfer/import-links.server'
import { linkPageSizes, linkSorts, linkStatuses } from '@/modules/links/link-status.constants'
import { linkFilterQuery } from '@/modules/links/link-filter-query'
import { linkFacets } from '@/modules/links/link-facets.server'
import { checkSlug } from '@/modules/links/check-slug.server'
import { linkImageUpload } from '@/modules/links/link-image-upload.server'
import { revokeLinkImage } from '@/modules/links/revoke-link-image.server'
import { LinkImageUploadInput } from '@/modules/links/link-image.schema'
import { scrapeLinkMetadata } from '@/modules/links/scrape-link-metadata.server'
import { fetchFavicon } from '@/modules/links/fetch-favicon.server'
import { linkStats } from './link-stats.server'
import { listDomains } from '@/modules/domains/list-domains.server'
import { addDomain } from '@/modules/domains/add-domain.server'
import { changeDomain } from '@/modules/domains/change-domain.server'
import { setDomainFallback } from '@/modules/domains/set-domain-fallback.server'
import type { DomainFallbackInput } from '@/modules/domains/domain-fallback.schema'
import { detectDomainMethod } from '@/modules/domains/detect-domain-method.server'
import { getDomainTraffic } from '@/modules/analytics/get-domain-traffic.server'
import { domainViewConfig } from './domain-view-config.server'
import { getAnalytics } from '@/modules/analytics/get-analytics.server'
import { getLiveAnalytics } from '@/modules/analytics/get-live-analytics.server'
import { LiveAnalyticsFilter } from '@/modules/analytics/live-analytics.schema'
import { createAnalyticsShare } from '@/modules/analytics/create-analytics-share.server'
import { previewAnalyticsShare } from '@/modules/analytics/preview-analytics-share.server'
import { listAnalyticsShares } from '@/modules/analytics/list-analytics-shares.server'
import { revokeAnalyticsShare } from '@/modules/analytics/revoke-analytics-share.server'
import { getSharedAnalytics } from '@/modules/analytics/get-shared-analytics.server'
import type { AnalyticsShareInput } from '@/modules/analytics/analytics-share-input.schema'
import { AnalyticsFilter, CompareQuery, FlowQuery } from '@/modules/analytics/analytics.schema'
import { getRecentClicks } from '@/modules/analytics/get-recent-clicks.server'
import { getRouteShares } from '@/modules/analytics/get-route-shares.server'
import { getFlow } from '@/modules/analytics/get-flow.server'
import { getCompare } from '@/modules/analytics/get-compare.server'
import { getClickCountries } from '@/modules/analytics/get-click-countries.server'
import { draftLink } from '@/modules/assistant/draft-link.server'
import { summarizeCompare } from '@/modules/assistant/summarize-compare.server'
import { translateCommand } from '@/modules/assistant/translate-command.server'
import { listMovers } from '@/modules/analytics/list-movers.server'
import { readAttention } from '@/modules/notifications/read-attention.server'
import { listKeys } from '@/modules/api-keys/list-keys.server'
import { createKey } from '@/modules/api-keys/create-key.server'
import { revokeKey } from '@/modules/api-keys/revoke-key.server'
import { rollKey } from '@/modules/api-keys/roll-key.server'
import { listAudit } from '@/modules/audit/list-audit.server'
import { listAuditActors } from '@/modules/audit/list-audit-actors.server'
import { listLinkChanges } from '@/modules/audit/list-link-changes.server'
import { auditCategories } from '@/modules/audit/audit-categories'
import type { InviteLinkInput } from '@/modules/organizations/invite-link-input.schema'
import type { KeyInput } from '@/modules/api-keys/key-input.schema'
import type { DomainInput } from '@/modules/domains/domain-input.schema'
import type { LinkInput } from '@/modules/links/link.schema'
import type { UtmTemplateInput } from '@/modules/utm-templates/utm-template-input.schema'
import { serviceInput } from './service-input'
import { listUtmTemplates } from '@/modules/utm-templates/list-utm-templates.server'
import { createUtmTemplate } from '@/modules/utm-templates/create-utm-template.server'
import { updateUtmTemplate } from '@/modules/utm-templates/update-utm-template.server'
import { deleteUtmTemplate } from '@/modules/utm-templates/delete-utm-template.server'
import { readSyncChanges } from '@/modules/sync/read-sync-changes.server'

const Id = t.String({ minLength: 1, maxLength: 200 })
const LinkBody = serviceInput<typeof LinkInput>()
const LinkFilterQuery = t.Object({
  search: t.Optional(t.String({ maxLength: 200 })),
  domainId: t.Optional(t.String()),
  tags: t.Optional(t.String({ maxLength: 700 })),
  creator: t.Optional(t.String()),
  status: t.Optional(t.UnionEnum(linkStatuses)),
  sort: t.Optional(t.UnionEnum(linkSorts)),
  page: t.Optional(t.Numeric({ minimum: 1, maximum: 10_000 })),
  pageSize: t.Optional(t.Numeric({ enum: [...linkPageSizes] })),
})
const organization = '/organizations/:organizationId'
// Daily click counts are bucketed into calendar days in the viewer's time zone; API callers default to UTC.
const ViewerZone = t.Object({ tz: t.Optional(t.String({ minLength: 1, maxLength: 64 })) })
const UtmTemplateBody = serviceInput<typeof UtmTemplateInput>()
const SummarizeBody = AnalyticsFilter.pipe(Schema.fieldsAssign({ start: Schema.Number, end: Schema.Number }))
// Click counts ride along with links only for callers that may read analytics, keys included when granted.
const canReadAnalytics = Effect.isSuccess(authorize('analytics:read'))
export const createApi = (
  env: Cloudflare.Env,
  ctx: { waitUntil: (promise: Promise<unknown>) => void },
  log: RequestLogger,
) =>
  new Elysia({ adapter: WebStandardAdapter, aot: false, prefix: '/api' })
    .onRequest(async ({ request }) => {
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) assertSameOrigin(request, env)
      if (
        ['POST', 'PUT', 'PATCH'].includes(request.method) &&
        request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json'
      )
        throw new AppError({ code: 'INVALID_CONTENT_TYPE', message: 'Send application/json.', status: 415 })
    })
    .onParse(({ request }) => (request.method === 'DELETE' ? {} : readBoundedJson(request)))
    .onBeforeHandle(({ route }) => log.set({ path: route }))
    .onError(({ error, code, set, route }) => {
      if (route && code !== 'NOT_FOUND') log.set({ path: route })
      if (error instanceof AppError) {
        if (error.status >= 500) recordFailure(log, error)
        log.set({ errorCode: error.code })
        set.status = error.status
        return { error: { code: error.code, message: error.message } }
      }
      if (code === 'VALIDATION' || code === 'PARSE') {
        log.set({ errorCode: 'INVALID_REQUEST' })
        set.status = code === 'VALIDATION' ? 422 : 400
        return { error: { code: 'INVALID_REQUEST', message: 'The request is invalid.' } }
      }
      if (code === 'NOT_FOUND') {
        log.set({ errorCode: 'NOT_FOUND' })
        set.status = 404
        return { error: { code: 'NOT_FOUND', message: 'API route not found.' } }
      }
      recordFailure(log, error)
      set.status = 500
      return { error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' } }
    })
    .post(
      '/shared-analytics',
      async ({ body, set }) => {
        const result = await runWithServices(env, getSharedAnalytics(env, body.token))
        set.status =
          result.status === 'missing'
            ? 404
            : result.status === 'revoked' || result.status === 'expired'
              ? 410
              : result.status === 'unavailable'
                ? 503
                : 200
        return result
      },
      { body: t.Object({ token: t.String({ maxLength: 128 }) }, { additionalProperties: false }) },
    )
    .get('/session', async ({ request }) => ({
      session: await runWithServices(env, readWorkspaceSession(request, env)),
    }))
    .post(
      '/invitations/accept',
      async ({ request, body }) =>
        runWithServices(
          env,
          acceptInviteLink((await requireCookieSession(request, env)).user.id, body.token),
        ),
      { body: t.Object({ token: Id }) },
    )
    .post(
      '/invite-links/preview',
      async ({ request, body }) => {
        await requireCookieSession(request, env)
        return runWithServices(env, previewInviteLink(body.token))
      },
      { body: t.Object({ token: Id }) },
    )
    .delete(organization, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, deleteOrganization.pipe(Effect.as({ ok: true }))),
    )
    .get(
      `${organization}/links`,
      ({ request, params, query: { tz = 'UTC', ...query } }) =>
        runWithActor(request, env, params.organizationId, readLinks(linkFilterQuery(query), tz, env, ctx)),
      { query: t.Composite([LinkFilterQuery, ViewerZone]) },
    )
    // Fresh counts for the links on screen, so they update in place without changing order.
    .get(
      `${organization}/links/live`,
      async ({ request, params, query: { ids: shown, tz = 'UTC', ...filter } }) => {
        const ids = shown.split(',').filter(Boolean).slice(0, 100)
        const counted = await runWithActor(request, env, params.organizationId, canReadAnalytics)
        const stats = counted
          ? await linkStats(env, ctx, params.organizationId, ids, tz, linkFilterQuery(filter))
          : null
        return {
          clicks: stats?.clicks ?? null,
          counting: stats?.counting ?? false,
          stats: stats?.stats ?? null,
        }
      },
      {
        query: t.Composite([LinkFilterQuery, ViewerZone, t.Object({ ids: t.String({ maxLength: 20_000 }) })]),
      },
    )
    .get(
      `${organization}/sync`,
      ({ request, params, query }) =>
        runWithActor(
          request,
          env,
          params.organizationId,
          readSyncChanges(query.since, query.full ?? false, query.tz ?? 'UTC', domainViewConfig(env)),
        ),
      {
        query: t.Composite([
          ViewerZone,
          t.Object({ since: t.Numeric({ minimum: 0 }), full: t.Optional(t.BooleanString()) }),
        ]),
      },
    )
    .get(`${organization}/links/facets`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, linkFacets),
    )
    .get(
      `${organization}/links/slug`,
      ({ request, params, query }) =>
        runWithActor(
          request,
          env,
          params.organizationId,
          checkSlug(query.domainId, query.slug, query.linkId),
        ),
      { query: t.Object({ domainId: Id, slug: t.String({ maxLength: 64 }), linkId: t.Optional(Id) }) },
    )
    .get(
      `${organization}/links/export`,
      ({ request, params, query: { cursor, ...filter } }) =>
        runWithActor(request, env, params.organizationId, exportLinks(linkFilterQuery(filter), cursor)),
      { query: t.Composite([LinkFilterQuery, t.Object({ cursor: t.Optional(t.String()) })]) },
    )
    .post(
      `${organization}/links/import`,
      async ({ request, params, body }) => {
        const outcomes = await runWithActor(
          request,
          env,
          params.organizationId,
          importLinks(body.links, body.dryRun, body.reserved),
        )
        return {
          results: outcomes.map((outcome) =>
            outcome.ok
              ? {
                  row: outcome.row,
                  ok: true as const,
                  label: outcome.label,
                  destination: outcome.destination,
                  duplicate: outcome.duplicate,
                  claim: outcome.claim,
                }
              : outcome,
          ),
        }
      },
      {
        body: t.Object({
          links: t.Array(t.Unknown(), { maxItems: 100 }),
          dryRun: t.Boolean(),
          reserved: t.Optional(t.Array(t.String({ maxLength: 300 }), { maxItems: 2000 })),
        }),
      },
    )
    .post(
      `${organization}/links/bulk`,
      async ({ request, params, body }) => {
        const outcomes = await runWithActor(
          request,
          env,
          params.organizationId,
          bulkLinks(body.ids, body.action, body.tags, body.expiresAt, body.destinations, body.edits),
        )
        return {
          results: outcomes.map((outcome) =>
            outcome.ok
              ? {
                  id: outcome.id,
                  ok: true as const,
                  changed: outcome.changed,
                  version: outcome.item?.version ?? null,
                  revert: outcome.revert,
                }
              : { id: outcome.id, ok: false as const, error: outcome.error },
          ),
        }
      },
      {
        body: t.Object({
          ids: t.Array(Id, { minItems: 1, maxItems: 100 }),
          action: t.UnionEnum([
            'archive',
            'restore',
            'tag',
            'untag',
            'expire',
            'delete',
            'destination',
            'edit',
          ]),
          edits: t.Optional(
            t.Array(
              t.Object({
                id: Id,
                version: t.Integer({ minimum: 1 }),
                tags: t.Array(t.String({ minLength: 1, maxLength: 32 }), { maxItems: 20 }),
                expiresAt: t.Nullable(t.Integer({ minimum: 1 })),
                archivedAt: t.Nullable(t.Integer({ minimum: 1 })),
              }),
              { minItems: 1, maxItems: 100 },
            ),
          ),
          destinations: t.Optional(
            t.Array(
              t.Object({
                id: Id,
                version: t.Integer({ minimum: 1 }),
                destination: t.String({ maxLength: 4096 }),
              }),
              { minItems: 1, maxItems: 100 },
            ),
          ),
          tags: t.Optional(t.Array(t.String({ minLength: 1, maxLength: 32 }), { maxItems: 20 })),
          expiresAt: t.Optional(t.Nullable(t.Integer({ minimum: 1 }))),
        }),
      },
    )
    .get(`${organization}/links/:id/aliases`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, listLinkAliases(params.id)),
    )
    .delete(`${organization}/links/:id/aliases/:domainId/:slug`, ({ request, params }) =>
      runWithActor(
        request,
        env,
        params.organizationId,
        removeLinkAlias(params.id, { domainId: params.domainId, slug: params.slug }).pipe(
          Effect.as({ ok: true }),
        ),
      ),
    )
    .post(
      `${organization}/link-metadata`,
      ({ request, params, body }) =>
        runWithActor(
          request,
          env,
          params.organizationId,
          scrapeLinkMetadata(body.destination, env, request.signal),
        ),
      { body: t.Object({ destination: t.String({ minLength: 1, maxLength: 4096 }) }) },
    )
    .get(`${organization}/favicons/:host`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, fetchFavicon(params.host, env)),
    )
    .post(
      `${organization}/link-image-upload`,
      ({ request, params, body }) =>
        runWithActor(request, env, params.organizationId, linkImageUpload(body, env)),
      { body: Schema.toStandardSchemaV1(LinkImageUploadInput) },
    )
    .delete(`${organization}/link-images/:filename`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, revokeLinkImage(params.filename, env)),
    )
    .post(
      `${organization}/links`,
      async ({ request, params, body, set }) => {
        const item = await runWithActor(request, env, params.organizationId, saveLink(body))
        set.status = 201
        return { item }
      },
      { body: LinkBody },
    )
    .put(
      `${organization}/links/:id`,
      async ({ request, params, body }) => {
        const item = await runWithActor(
          request,
          env,
          params.organizationId,
          saveLink(body.input, params.id, body.version),
        )
        return { item }
      },
      { body: t.Object({ input: LinkBody, version: t.Integer({ minimum: 1 }) }) },
    )
    .delete(`${organization}/links/:id`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, deleteLink(params.id).pipe(Effect.as({ ok: true }))),
    )
    .delete(`${organization}/examples`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, removeExamples.pipe(Effect.as({ ok: true }))),
    )
    .get(`${organization}/utm-templates`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, listUtmTemplates),
    )
    .post(
      `${organization}/utm-templates`,
      async ({ request, params, body, set }) => {
        const template = await runWithActor(request, env, params.organizationId, createUtmTemplate(body))
        set.status = 201
        return template
      },
      { body: UtmTemplateBody },
    )
    .put(
      `${organization}/utm-templates/:id`,
      ({ request, params, body }) =>
        runWithActor(
          request,
          env,
          params.organizationId,
          updateUtmTemplate(params.id, body.version, body.input),
        ),
      { body: t.Object({ input: UtmTemplateBody, version: t.Integer({ minimum: 1 }) }) },
    )
    .delete(`${organization}/utm-templates/:id`, ({ request, params }) =>
      runWithActor(
        request,
        env,
        params.organizationId,
        deleteUtmTemplate(params.id).pipe(Effect.as({ ok: true })),
      ),
    )
    .get(
      `${organization}/domains`,
      ({ request, params, query }) =>
        runWithActor(
          request,
          env,
          params.organizationId,
          listDomains(domainViewConfig(env), query.tz ?? 'UTC'),
        ),
      { query: ViewerZone },
    )
    .get(
      `${organization}/domains/traffic`,
      ({ request, params, query }) =>
        runWithActor(request, env, params.organizationId, getDomainTraffic(query.tz ?? 'UTC')),
      { query: ViewerZone },
    )
    .get(
      `${organization}/domains/detect`,
      ({ request, params, query }) =>
        runWithActor(request, env, params.organizationId, detectDomainMethod(query.address)),
      { query: t.Object({ address: t.String({ minLength: 1, maxLength: 400 }) }) },
    )
    .post(
      `${organization}/domains`,
      ({ request, params, body }) =>
        runWithActor(
          request,
          env,
          params.organizationId,
          addDomain(body, new URL(env.APP_URL).hostname).pipe(Effect.map(({ id }) => ({ id }))),
        ),
      { body: serviceInput<typeof DomainInput>() },
    )
    .post(
      `${organization}/domains/:id/actions`,
      ({ request, params, body }) =>
        runWithActor(
          request,
          env,
          params.organizationId,
          changeDomain(params.id, body.action, {
            withLinks: body.withLinks,
            background: body.background,
          }).pipe(Effect.as({ ok: true })),
        ),
      {
        body: t.Object({
          action: t.Union([
            t.Literal('check'),
            t.Literal('enable'),
            t.Literal('disable'),
            t.Literal('default'),
            t.Literal('delete'),
          ]),
          withLinks: t.Optional(t.Boolean()),
          background: t.Optional(t.Boolean()),
        }),
      },
    )
    .put(
      `${organization}/domains/:id/fallback`,
      ({ request, params, body }) =>
        runWithActor(
          request,
          env,
          params.organizationId,
          setDomainFallback(params.id, body).pipe(Effect.as({ ok: true })),
        ),
      { body: serviceInput<typeof DomainFallbackInput>() },
    )
    .get(`${organization}/analytics/shares`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, listAnalyticsShares(env)),
    )
    .post(
      `${organization}/analytics/shares/preview`,
      ({ request, params, body }) =>
        runWithActor(request, env, params.organizationId, previewAnalyticsShare(body)),
      { body: Schema.toStandardSchemaV1(AnalyticsFilter) },
    )
    .post(
      `${organization}/analytics/shares`,
      ({ request, params, body }) =>
        runWithActor(request, env, params.organizationId, createAnalyticsShare(body)),
      { body: serviceInput<typeof AnalyticsShareInput>() },
    )
    .delete(`${organization}/analytics/shares/:id`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, revokeAnalyticsShare(params.id)),
    )
    .get(
      `${organization}/analytics`,
      ({ request, params, query }) => runWithActor(request, env, params.organizationId, getAnalytics(query)),
      { query: Schema.toStandardSchemaV1(AnalyticsFilter) },
    )
    .get(
      `${organization}/analytics/live`,
      ({ request, params, query }) =>
        runWithActor(request, env, params.organizationId, getLiveAnalytics(query)),
      { query: Schema.toStandardSchemaV1(LiveAnalyticsFilter) },
    )
    .get(
      `${organization}/analytics/recent`,
      ({ request, params, query }) =>
        runWithActor(request, env, params.organizationId, getRecentClicks(query)),
      { query: t.Object({ linkId: t.Optional(t.String({ minLength: 1, maxLength: 200 })) }) },
    )
    .get(`${organization}/analytics/routes/:linkId`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, getRouteShares(params.linkId)),
    )
    .get(
      `${organization}/analytics/flow`,
      ({ request, params, query: { third, ...filter } }) =>
        runWithActor(request, env, params.organizationId, getFlow(filter, third ?? null)),
      { query: Schema.toStandardSchemaV1(FlowQuery) },
    )
    .get(
      `${organization}/analytics/compare`,
      ({ request, params, query: { start, end, ...filter } }) =>
        runWithActor(request, env, params.organizationId, getCompare(filter, { start, end })),
      { query: Schema.toStandardSchemaV1(CompareQuery) },
    )
    .get(
      `${organization}/analytics/countries`,
      ({ request, params, query }) =>
        runWithActor(request, env, params.organizationId, getClickCountries(query)),
      { query: Schema.toStandardSchemaV1(AnalyticsFilter) },
    )
    .post(
      `${organization}/assistant/draft-link`,
      ({ request, params, body }) => runWithActor(request, env, params.organizationId, draftLink(env, body)),
      {
        body: t.Object({
          destination: t.String({ minLength: 1, maxLength: 2048 }),
          title: t.Optional(t.String({ maxLength: 300 })),
          description: t.Optional(t.String({ maxLength: 1000 })),
        }),
      },
    )
    .post(
      `${organization}/assistant/summarize`,
      ({ request, params, body: { start, end, ...filter } }) =>
        runWithActor(request, env, params.organizationId, summarizeCompare(env, filter, { start, end })),
      { body: Schema.toStandardSchemaV1(SummarizeBody) },
    )
    .post(
      `${organization}/assistant/command`,
      ({ request, params, body }) =>
        runWithActor(request, env, params.organizationId, translateCommand(env, body)),
      {
        body: t.Object({
          text: t.String({ minLength: 1, maxLength: 300 }),
          page: t.String({ maxLength: 40 }),
          selected: t.Integer({ minimum: 0, maximum: 100 }),
          today: t.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' }),
          tz: t.String({ minLength: 1, maxLength: 64 }),
        }),
      },
    )
    .get(
      `${organization}/analytics/movers`,
      ({ request, params, query }) =>
        runWithActor(request, env, params.organizationId, listMovers(query.tz ?? 'UTC')),
      { query: ViewerZone },
    )
    .get(`${organization}/attention`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, readAttention),
    )
    .get(`${organization}/keys`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, listKeys),
    )
    .post(
      `${organization}/keys`,
      ({ request, params, body }) => runWithActor(request, env, params.organizationId, createKey(body)),
      { body: serviceInput<typeof KeyInput>() },
    )
    .delete(`${organization}/keys/:id`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, revokeKey(params.id).pipe(Effect.as({ ok: true }))),
    )
    .post(
      `${organization}/keys/:id/roll`,
      ({ request, params }) => runWithActor(request, env, params.organizationId, rollKey(params.id)),
      { body: t.Object({}) },
    )
    .get(
      `${organization}/audit`,
      ({ request, params, query: { cursor, ...filter } }) =>
        runWithActor(request, env, params.organizationId, listAudit(filter, cursor)),
      {
        query: t.Object({
          category: t.Optional(t.Union(auditCategories.map((category) => t.Literal(category)))),
          actor: t.Optional(t.String()),
          target: t.Optional(t.String()),
          cursor: t.Optional(t.String()),
        }),
      },
    )
    .get(
      `${organization}/audit/changes`,
      ({ request, params, query: { target, ...window } }) =>
        runWithActor(request, env, params.organizationId, listLinkChanges(window, target)),
      {
        query: t.Object({
          from: t.Numeric({ minimum: 0 }),
          to: t.Numeric({ minimum: 0 }),
          target: t.Optional(t.String()),
        }),
      },
    )
    .get(`${organization}/audit/actors`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, listAuditActors),
    )
    .get(`${organization}/members`, ({ request, params }) =>
      runWithActor(request, env, params.organizationId, getRoster),
    )
    .post(
      `${organization}/invite-links`,
      ({ request, params, body }) =>
        runWithActor(request, env, params.organizationId, createInviteLink(body)),
      { body: serviceInput<typeof InviteLinkInput>() },
    )
    .delete(`${organization}/invite-links/:id`, ({ request, params }) =>
      runWithActor(
        request,
        env,
        params.organizationId,
        revokeInviteLink(params.id).pipe(Effect.as({ ok: true })),
      ),
    )

export type Api = ReturnType<typeof createApi>
