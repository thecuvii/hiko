import { Effect } from 'effect'
import { subDays } from 'date-fns'
import { DomainRepository } from './domain.repository.server'

// Unverified external claims would otherwise reserve a hostname for every organization.
export const expireDomainClaims = Effect.gen(function* () {
  return yield* (yield* DomainRepository).expireClaims(subDays(Date.now(), 7).getTime())
})
