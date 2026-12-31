import { Effect } from 'effect'
import { subDays, subHours } from 'date-fns'
import { lt, notInArray } from 'drizzle-orm'
import { DomainRepository } from '@/modules/domains/domain.repository.server'
import { expireDomainClaims } from '@/modules/domains/expire-domain-claims.server'
import { reconcileDomain } from '@/modules/domains/reconcile-domain.server'
import { retryDomainDeletions } from '@/modules/domains/retry-domain-deletions.server'
import { sweepLinkImages } from '@/modules/links/sweep-link-images.server'
import { checkDestinations } from '@/modules/links/check-destinations.server'
import { sendPendingAlerts } from '@/modules/notifications/send-pending-alerts.server'
import { attempt } from './attempt'
import { createDb } from './db.server'
import { rateLimit } from '@/modules/auth/auth.table'
import { localMail } from '@/modules/notifications/mail.table'
import { organization } from '@/modules/organizations/organization.table'
import { syncChange } from '@/modules/sync/sync.table'
import { SyncRepository } from '@/modules/sync/sync.repository.server'
import { notifySync } from '@/modules/sync/notify-sync.server'
import { serviceLayers } from './service-layers.server'
import { runLoggedJob } from './run-logged-job.server'
import { runEffect } from './run-effect.server'
import { recordFailure } from './record-failure.server'
import { deploymentLogContext } from './deployment-log-context.server'

export function runMaintenance(env: Cloudflare.Env) {
  return runLoggedJob('maintenance', (log) =>
    runEffect(
      Effect.gen(function* () {
        yield* Effect.sync(() => log.set(deploymentLogContext(env)))
        const db = createDb(env.DB)
        const syncedBefore = yield* Effect.result((yield* SyncRepository).clock())
        const cleaned = yield* Effect.result(
          attempt(() =>
            db.batch([
              db.delete(rateLimit).where(lt(rateLimit.lastRequest, subDays(Date.now(), 1).getTime())),
              db.delete(localMail).where(lt(localMail.createdAt, subHours(Date.now(), 1).getTime())),
              // Changes recorded while a deleted organization's rows cascaded away.
              db
                .delete(syncChange)
                .where(
                  notInArray(
                    syncChange.organizationId,
                    db.select({ id: organization.id }).from(organization),
                  ),
                ),
            ]),
          ),
        )
        const expired = yield* Effect.result(expireDomainClaims)
        const domains = yield* DomainRepository
        // The domain pages show 30 days of check history; a failed prune must not hold up the checks below.
        const pruned = yield* Effect.result(domains.pruneChecks(subDays(Date.now(), 30).getTime()))
        const dueResult = yield* Effect.result(domains.due())
        const due = dueResult._tag === 'Success' ? dueResult.success : []
        // One failing domain must not stop the remaining checks.
        const checks = yield* Effect.forEach(due, (record) => Effect.result(reconcileDomain(record)), {
          concurrency: 3,
        })
        // Deletions interrupted after the provider call finish here instead of waiting for a manual retry.
        const deletionsResult = yield* Effect.result(retryDomainDeletions)
        const deletions =
          deletionsResult._tag === 'Success' ? deletionsResult.success : { results: [], marked: undefined }
        const images = yield* Effect.result(sweepLinkImages(env))
        // About 50 of the least recently checked links per run feed Needs attention and the links list.
        const destinations = yield* Effect.result(checkDestinations(env))
        // Owners and admins hear once about each confirmed failure, retried until delivered.
        const alerted = yield* Effect.result(sendPendingAlerts(env))
        const delivered = alerted._tag === 'Success' ? alerted.success : []
        const outcomes = [
          { result: syncedBefore, operation: 'sync.clock' },
          { result: cleaned, operation: 'maintenance.cleanup' },
          { result: expired, operation: 'domain.expire-claims' },
          { result: dueResult, operation: 'domain.due' },
          ...checks.map((result) => ({ result, operation: 'domain.reconcile' })),
          ...(deletionsResult._tag === 'Failure'
            ? [{ result: deletionsResult, operation: 'domain.delete-list' }]
            : [
                ...deletions.results.map((result) => ({ result, operation: 'domain.delete' })),
                ...(deletions.marked ? [{ result: deletions.marked, operation: 'domain.alert' }] : []),
              ]),
          { result: images, operation: 'link-image.sweep' },
          { result: pruned, operation: 'domain-check.prune' },
          { result: destinations, operation: 'link.destination-check' },
          ...[alerted, ...delivered].map((result) => ({ result, operation: 'attention.alert' })),
          // Checks above change domains and links that open tabs show.
          {
            result: yield* Effect.result(
              notifySync(env, syncedBefore._tag === 'Success' ? syncedBefore.success : undefined),
            ),
            operation: 'sync.notify',
          },
        ]
        const failures = outcomes.flatMap(({ result, operation }) => {
          if (result._tag === 'Success' || result.failure.code === 'DOMAIN_BUSY') return []
          recordFailure(log, result.failure, operation)
          return [result.failure.code]
        })
        if (failures.length > 0) log.set({ errorCode: failures[0] })
        return {
          expired: expired._tag === 'Success' ? expired.success : 0,
          prunedChecks: pruned._tag === 'Success' ? pruned.success : 0,
          checked: due.length,
          deleting: deletions.results.length,
          sweptImages: images._tag === 'Success' ? images.success : 0,
          destinations: destinations._tag === 'Success' ? destinations.success : null,
          // Organizations told; alerts name short addresses, so only counts reach the log.
          alerted: delivered.filter((result) => result._tag === 'Success').length,
          failures,
        }
      }).pipe(
        Effect.provide(serviceLayers(env)),
        Effect.tap((result) => Effect.sync(() => log.set(result))),
      ),
    ),
  )
}
