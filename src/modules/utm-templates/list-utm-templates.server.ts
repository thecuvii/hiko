import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { UtmTemplateRepository } from './utm-template.repository.server'

export const listUtmTemplates = Effect.gen(function* () {
  const actor = yield* authorize('links:read')
  return yield* (yield* UtmTemplateRepository).list(actor.organizationId)
})
