import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { decodeUtmTemplateInput } from './utm-template-input.server'
import { UtmTemplateRepository } from './utm-template.repository.server'

export const updateUtmTemplate = (id: string, version: number, input: unknown) =>
  Effect.gen(function* () {
    const actor = yield* authorize('organization:update')
    const values = yield* decodeUtmTemplateInput(input)
    const updatedAt = Date.now()
    const outcome = yield* (yield* UtmTemplateRepository).update(
      actor.organizationId,
      id,
      version,
      { ...values, updatedAt },
      actor,
    )
    if (outcome === 'missing') return yield* fail('NOT_FOUND', 'This template was deleted.', 404)
    if (outcome === 'conflict')
      return yield* fail(
        'UTM_TEMPLATE_CONFLICT',
        'This template changed while you were editing. Review it and save again.',
        409,
      )
    return { id, organizationId: actor.organizationId, ...values, version: version + 1, updatedAt }
  })
