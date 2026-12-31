import { Effect, Schema } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { actorLabel } from '@/modules/audit/actor-label'
import { commandPages } from '@/modules/command/command-pages'
import { parseExpiryDate } from '@/modules/command/parse-expiry-date'
import { urlFromQuery } from '@/modules/command/url-from-query'
import { domainAddress } from '@/modules/domains/domain-address'
import { domainReady } from '@/modules/domains/domain-ready'
import { DomainRepository } from '@/modules/domains/domain.repository.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { suggestedSlug } from './suggested-slug'
import { normalizeTags } from '@/modules/links/normalize-tags'
import { suggestedValue } from './suggested-value'
import { applyUtmTemplate } from '@/modules/utm-templates/apply-utm-template'
import { updateUtmParameter } from '@/modules/utm-templates/update-utm-parameter'
import { UtmTemplateRepository } from '@/modules/utm-templates/utm-template.repository.server'
import { Assistant } from './assistant.service.server'
import { limitAssistant } from './limit-assistant.server'
import type { TranslatedCommand } from './translated-command'

// Flat on purpose: every field is always present, empty when it does not apply, which models follow
// more reliably than unions.
const Answer = Schema.Struct({
  kind: Schema.Literals(['navigate', 'create', 'archive', 'change', 'filter', 'unknown']),
  page: Schema.String,
  destination: Schema.String,
  slug: Schema.String,
  tags: Schema.Array(Schema.String),
  untags: Schema.Array(Schema.String),
  clearExpiry: Schema.Boolean,
  utmTemplate: Schema.String,
  utm: Schema.Struct({ source: Schema.String, medium: Schema.String, campaign: Schema.String }),
  date: Schema.String,
  status: Schema.String,
  domain: Schema.String,
  creator: Schema.String,
})

const instructions = `You read one sentence typed into the command palette of a link shortener and map it onto
exactly one command. Answer with kind:
- navigate: open a page; page is one of the given pages.
- create: a new short link; destination is the URL to shorten, slug the requested short code, tags the requested
  tags, utmTemplate the name of one given UTM template when the sentence names it, utm the UTM values it states,
  domain the given domain it should live on.
- archive: archive the selected links.
- change: tag, untag and set or clear the expiry of the selected links, one or several of these in one
  sentence. tags are the tags to add, untags the tags to remove, date the new expiry as YYYY-MM-DD resolved
  from today ("end of the month" is its last day), clearExpiry true when the expiry should be removed.
- filter: show links by status (active, expired or archived), one tag, one given domain or one given creator.
- unknown: anything else, anything ambiguous, or several commands other than one change.
Fill only what the sentence states. Leave every other field empty: "", [] or false. Never invent tags, domains,
templates or creators that are not given, except new tags for create and tag. Prefer unknown over guessing.`

const none: TranslatedCommand = { kind: 'unknown' }
const statuses = ['active', 'expired', 'archived'] as const
const writes: string[] = ['create', 'archive', 'change']
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

// Reads one sentence as a palette command. The model only proposes; every value is checked against this
// organization's tags, domains, templates and creators, and against the person's context and permissions.
export const translateCommand = (
  env: Cloudflare.Env,
  request: { text: string; page: string; selected: number; today: string; tz: string },
) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:read')
    const organizationId = actor.organizationId
    yield* limitAssistant(env, organizationId)
    const canReadDomains = yield* Effect.isSuccess(authorize('domains:read'))
    const [facets, domainRecords, templates] = yield* Effect.all([
      (yield* LinkRepository).facets(organizationId),
      canReadDomains ? (yield* DomainRepository).list(organizationId) : Effect.succeed([]),
      (yield* UtmTemplateRepository).list(organizationId),
    ])
    const serving = domainRecords
      .filter((domain) => domainReady(domain))
      .map((domain) => ({ id: domain.id, address: domainAddress(domain) }))
    const creators = facets.creators.map((creator) => ({ id: creator.id, name: actorLabel(creator) }))
    const answer = yield* (yield* Assistant).run({
      name: 'translate-command',
      instructions,
      input: JSON.stringify({
        sentence: request.text,
        currentPage: request.page,
        selectedLinks: request.selected,
        today: request.today,
        pages: commandPages.map((page) => page.key),
        tags: facets.tags.map((item) => item.tag),
        domains: serving.map((domain) => domain.address),
        utmTemplates: templates.map((template) => template.name),
        creators: creators.map((creator) => creator.name),
      }),
      schema: Answer,
    })
    const tags = normalizeTags(answer.tags).filter((tag) => tag.length <= 32)
    const known = (tag: string) => facets.tags.some((item) => item.tag === tag)
    const domain = answer.domain ? (serving.find((item) => same(item.address, answer.domain)) ?? null) : null
    // A named domain that does not serve links here is a misreading, not a reason to pick another.
    if (answer.domain && !domain) return none
    const command = ((): TranslatedCommand => {
      switch (answer.kind) {
        case 'navigate': {
          const page = commandPages.find((item) => item.key === answer.page)?.key
          return page ? { kind: 'navigate', page } : none
        }
        case 'create': {
          const template = answer.utmTemplate
            ? templates.find((item) => same(item.name, answer.utmTemplate))
            : undefined
          if (answer.utmTemplate && !template) return none
          const url = urlFromQuery(answer.destination)
          if (!url) return none
          const withTemplate = template ? applyUtmTemplate(url, template) : url
          const destination = (['source', 'medium', 'campaign'] as const).reduce(
            (current, field) =>
              suggestedValue(answer.utm[field])
                ? updateUtmParameter(current, field, suggestedValue(answer.utm[field]))
                : current,
            withTemplate,
          )
          return {
            kind: 'create',
            destination,
            slug: suggestedSlug(answer.slug),
            tags: tags.slice(0, 20),
            domain,
          }
        }
        case 'archive':
          return request.selected > 0 ? { kind: 'archive' } : none
        case 'change': {
          // Every part must hold: tags to remove exist, a tag is not both added and removed, a new expiry is
          // a real future date, and an expiry is not both set and cleared.
          const remove = normalizeTags(answer.untags)
          const expiresAt = answer.date ? parseExpiryDate(answer.date, request.tz) : null
          const valid =
            request.selected > 0 &&
            tags.length === normalizeTags(answer.tags).length &&
            tags.length <= 20 &&
            remove.length <= 20 &&
            remove.every(known) &&
            !tags.some((tag) => remove.includes(tag)) &&
            (!answer.date || (expiresAt !== null && expiresAt > Date.now())) &&
            !(answer.date && answer.clearExpiry) &&
            (tags.length > 0 || remove.length > 0 || Boolean(answer.date) || answer.clearExpiry)
          return valid
            ? {
                kind: 'change',
                add: tags,
                remove,
                expiry: answer.clearExpiry ? { expiresAt: null } : expiresAt === null ? null : { expiresAt },
              }
            : none
        }
        case 'filter': {
          const status = statuses.find((item) => item === answer.status) ?? null
          const [tag = null] = tags
          const creator = answer.creator
            ? (creators.find((item) => same(item.name, answer.creator)) ?? null)
            : null
          const valid =
            (!answer.status || status !== null) &&
            tags.length <= 1 &&
            (tag === null || known(tag)) &&
            (!answer.creator || creator !== null) &&
            Boolean(status || tag || domain || creator)
          return valid ? { kind: 'filter', status, tag, domain, creator } : none
        }
        default:
          return none
      }
    })()
    // Changes need the right to write links; navigating and filtering only need the right to read them.
    if (writes.includes(command.kind)) yield* authorize('links:write')
    return command
  })
