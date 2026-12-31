import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { decodeUtmTemplateInput } from './utm-template-input.server'
import { UtmTemplateRepository } from './utm-template.repository.server'

export const createUtmTemplate = (input: unknown) =>
  Effect.gen(function* () {
    const actor = yield* authorize('organization:update')
    const values = yield* decodeUtmTemplateInput(input)
    const now = Date.now()
    const template = {
      id: crypto.randomUUID(),
      organizationId: actor.organizationId,
      ...values,
      version: 1,
      createdAt: now,
      updatedAt: now,
    }
    if (!(yield* (yield* UtmTemplateRepository).create(template, 50, actor)))
      return yield* fail('UTM_TEMPLATE_LIMIT', 'An organization can have up to 50 UTM templates.', 409)
    return template
  })
