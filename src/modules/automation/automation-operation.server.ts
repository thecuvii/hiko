import { Effect, Schema } from 'effect'
import { automationContract } from '@hiko/automation-contract/automation-contract'
import type { AutomationOperation } from '@hiko/automation-contract/automation-contract'
import { decodeAutomationInput } from '@hiko/automation-contract/decode-automation-input'
import { AppError } from '@/server/app-error'
import { domainViewConfig } from '@/server/domain-view-config.server'
import { authorize } from '@/modules/auth/authorize.server'
import { getLink } from '@/modules/links/get-link.server'
import { listLinks } from '@/modules/links/list-links.server'
import { listRankedLinks } from '@/modules/analytics/list-ranked-links.server'
import { saveLink } from '@/modules/links/save-link.server'
import { deleteLink } from '@/modules/links/delete-link.server'
import { listDomains } from '@/modules/domains/list-domains.server'
import { getAnalytics } from '@/modules/analytics/get-analytics.server'
import { AnalyticsFilter } from '@/modules/analytics/analytics.schema'
import { requireTimeZone } from '@/server/require-time-zone'
import { automationLink } from './automation-link'
import { automationLinkSummary } from './automation-link-summary'
import { automationDomain } from './automation-domain'

const decode = <Operation extends AutomationOperation>(operation: Operation, input: unknown) =>
  Effect.try({
    try: () => decodeAutomationInput(operation, input),
    catch: () => new AppError({ code: 'INVALID_REQUEST', message: 'Invalid automation input.', status: 422 }),
  })

// Business operations stay in their owning modules; this boundary validates and projects machine DTOs.
export function automationOperation(operation: AutomationOperation, input: unknown, env: Cloudflare.Env) {
  return Effect.gen(function* () {
    const actor = yield* authorize(automationContract[operation].scope)
    if (actor.type !== 'api_key' || !actor.scopes)
      return yield* new AppError({
        code: 'UNAUTHORIZED',
        message: 'Use an API key to access automation.',
        status: 401,
      })

    switch (operation) {
      case 'whoami': {
        yield* decode(operation, input)
        return {
          organizationId: actor.organizationId,
          apiKey: { id: actor.id, name: actor.name, scopes: [...actor.scopes] },
        }
      }
      case 'list_links': {
        const { tz = 'UTC', ...filter } = yield* decode(operation, input)
        yield* requireTimeZone(tz)
        const query =
          filter.sort === 'clicks' || filter.sort === 'change'
            ? listRankedLinks(filter, filter.sort, tz)
            : listLinks(filter)
        const result = yield* query
        return {
          items: result.items.map(automationLinkSummary),
          total: result.total,
          page: result.page,
          pageSize: result.pageSize,
          unranked: 'unranked' in result ? result.unranked : false,
        }
      }
      case 'get_link': {
        const data = yield* decode(operation, input)
        return { item: automationLink(yield* getLink(data.id)) }
      }
      case 'create_link': {
        const data = yield* decode(operation, input)
        return { item: automationLink(yield* saveLink(data)) }
      }
      case 'update_link': {
        const data = yield* decode(operation, input)
        return { item: automationLink(yield* saveLink(data.input, data.id, data.version)) }
      }
      case 'delete_link': {
        const data = yield* decode(operation, input)
        yield* deleteLink(data.id)
        return { ok: true as const, id: data.id }
      }
      case 'list_domains': {
        const { tz = 'UTC' } = yield* decode(operation, input)
        const result = yield* listDomains(domainViewConfig(env), tz)
        return { items: result.items.map(automationDomain), available: result.available }
      }
      case 'get_analytics': {
        const data = yield* decode(operation, input)
        const filter = yield* Schema.decodeUnknownEffect(AnalyticsFilter)({
          range: '7d',
          tz: 'UTC',
          ...data,
        }).pipe(
          Effect.mapError(
            () =>
              new AppError({ code: 'INVALID_REQUEST', message: 'Invalid analytics filters.', status: 422 }),
          ),
        )
        return yield* getAnalytics(filter)
      }
    }
  })
}
