import { Effect, Schema } from 'effect'
import { assert } from '@/server/assert'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { DomainRepository } from '@/modules/domains/domain.repository.server'
import type { Domain } from '@/modules/domains/domain.repository.server'
import { domainReady } from '@/modules/domains/domain-ready'
import type { LinkWrite } from './link.repository.server'
import { LinkInput } from './link.schema'
import type { LinkRecord } from './link.schema'
import { normalizeSlug } from './normalize-slug'
import { normalizeTags } from './normalize-tags'
import { randomSlug } from './random-slug'
import { slugRule } from './slug-rule'
import { validSlug } from './valid-slug'
import { linkFieldError } from './link-field-error'
import { sameDestinations } from './same-destinations'
import { resolveLinkWorkflow } from './resolve-link-workflow'
import { workflowProblem } from './workflow-problem'

// A new password stays unhashed in a draft, so repositories cannot accept a draft as a write.
export type LinkDraft = Omit<LinkWrite, 'passwordHash'> & {
  passwordHash: { unhashed: string } | null | undefined
}

// Validates input into the record that would be stored, without hashing a password or writing.
// Callers that already loaded the chosen domain pass it to skip the lookup.
export const draftLink = (input: unknown, existing: LinkRecord | null, domain?: Domain) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    const data = yield* Schema.decodeUnknownEffect(LinkInput)(input).pipe(Effect.mapError(linkFieldError))
    const chosen =
      domain?.id === data.domainId
        ? domain
        : yield* (yield* DomainRepository).get(actor.organizationId, data.domainId)
    const keepsDomain = existing?.domainId === data.domainId && chosen?.providerStatus !== 'deleting'
    if (!chosen || !(keepsDomain || domainReady(chosen)))
      return yield* fail('DOMAIN_NOT_READY', 'Choose an active, verified domain.')
    const slug = normalizeSlug(data.slug || existing?.slug || randomSlug())
    yield* assert(validSlug(slug), 'INVALID_SLUG', slugRule)
    const password = data.password
    const now = Date.now()
    const draft = {
      id: existing?.id ?? crypto.randomUUID(),
      organizationId: actor.organizationId,
      domainId: data.domainId,
      hostname: chosen.hostname,
      basePath: chosen.basePath,
      slug,
      destination: new URL(data.destination).href,
      workflow: data.workflow ?? existing?.workflow ?? null,
      passwordHash: typeof password === 'string' ? { unhashed: password } : password,
      passwordProtected:
        data.password === undefined ? (existing?.passwordProtected ?? false) : data.password !== null,
      ios:
        data.ios === undefined ? (existing?.ios ?? null) : data.ios === null ? null : new URL(data.ios).href,
      android:
        data.android === undefined
          ? (existing?.android ?? null)
          : data.android === null
            ? null
            : new URL(data.android).href,
      geo:
        data.geo === undefined
          ? (existing?.geo ?? {})
          : Object.fromEntries(
              Object.entries(data.geo)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([code, destination]) => [code, new URL(destination).href]),
            ),
      preview:
        data.preview === undefined
          ? (existing?.preview ?? null)
          : data.preview === null
            ? null
            : {
                title: data.preview.title.trim(),
                description: data.preview.description.trim(),
                image: data.preview.image === null ? null : new URL(data.preview.image).href,
              },
      // Omitted fields keep their current values; send '', [] or null to clear them.
      title: (data.title ?? existing?.title ?? '').trim(),
      note: (data.note ?? existing?.note ?? '').trim(),
      tags: normalizeTags(data.tags ?? existing?.tags ?? []),
      archivedAt: existing?.archivedAt ?? null,
      expiresAt: data.expiresAt === undefined ? (existing?.expiresAt ?? null) : data.expiresAt,
      destinationStatus: null,
      destinationCheckedAt: null,
      destinationFailure: null,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      createdBy: existing?.createdBy ?? { type: actor.type, id: actor.id, name: actor.name },
      example: chosen.provider === 'example',
    } satisfies LinkDraft
    const config = { ...draft, preview: draft.preview !== null }
    draft.workflow = data.workflow ?? resolveLinkWorkflow(config, draft.workflow)
    const problem = workflowProblem(draft.workflow, config)
    if (problem) return yield* fail('INVALID_WORKFLOW', problem)
    // Only the background check sets health; it no longer applies once any destination changes.
    return existing && sameDestinations(existing, draft)
      ? {
          ...draft,
          destinationStatus: existing.destinationStatus,
          destinationCheckedAt: existing.destinationCheckedAt,
          destinationFailure: existing.destinationFailure,
        }
      : draft
  })
