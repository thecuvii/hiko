import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { UtmTemplateRepository } from './utm-template.repository.server'

export const deleteUtmTemplate = (id: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('organization:update')
    if (!(yield* (yield* UtmTemplateRepository).remove(actor.organizationId, id, actor)))
      return yield* fail('NOT_FOUND', 'UTM template not found.', 404)
  })
