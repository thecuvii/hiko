import { Effect } from 'effect'
import { assert } from '@/server/assert'
import { fail } from '@/server/fail'
import { authorize } from '@/modules/auth/authorize.server'
import { DomainRepository } from './domain.repository.server'
import { domainReady } from './domain-ready'
import { reconcileDomain } from './reconcile-domain.server'
import { removeDomain } from './remove-domain.server'

// Background checks within this window return the stored result, so open pages cannot hammer the provider;
// a person pressing Check now always gets a fresh inspection. Just under the connect dialog's 10-second poll,
// so each of its polls inspects again.
const checkInterval = 9_000
const audited = {
  enable: 'domain.resumed',
  disable: 'domain.paused',
  default: 'domain.made_default',
} as const
export const changeDomain = (
  id: string,
  action: 'check' | 'enable' | 'disable' | 'default' | 'delete',
  options: { withLinks?: boolean; background?: boolean } = {},
) =>
  Effect.gen(function* () {
    const actor = yield* authorize('domains:write')
    const repo = yield* DomainRepository
    const record = yield* repo.get(actor.organizationId, id)
    if (!record) return yield* fail('NOT_FOUND', 'Domain not found.', 404)
    yield* assert(
      record.providerStatus !== 'deleting' || action === 'delete',
      'DOMAIN_DELETING',
      'Retry deleting this domain to finish provider cleanup.',
      409,
    )
    yield* assert(
      record.provider !== 'example' || action === 'delete',
      'EXAMPLE_DOMAIN',
      'Example domains never serve links. Delete it and connect your own domain.',
      409,
    )
    if (action === 'check')
      return options.background &&
        record.lastCheckedAt !== null &&
        Date.now() - record.lastCheckedAt < checkInterval
        ? record
        : yield* reconcileDomain(record)
    if (action === 'delete') return yield* removeDomain(record, actor, options.withLinks)
    if (action === 'default')
      yield* assert(domainReady(record), 'DOMAIN_NOT_READY', 'Verify and enable this domain first.', 409)
    const next = {
      ...record,
      enabled: action === 'disable' ? false : action === 'enable' ? true : record.enabled,
      isDefault: action === 'default' ? true : action === 'disable' ? false : record.isDefault,
    }
    if (!(yield* repo.update(next, actor, audited[action])))
      return yield* action === 'default'
        ? fail('DOMAIN_NOT_READY', 'Verify and enable this domain first.', 409)
        : fail('DOMAIN_DELETING', 'This domain is being deleted. Refresh and try again.', 409)
    // Pausing the default hands the role to another serving domain; resuming fills a vacant one.
    if (action !== 'default') yield* repo.ensureDefault(actor.organizationId)
    // Paused domains are not checked, so a resumed one is checked now rather than trusting its old state. A
    // check that cannot run here is left to the next maintenance run, which finds the domain due.
    if (action === 'enable') return yield* reconcileDomain(next).pipe(Effect.orElseSucceed(() => next))
    return next
  })
