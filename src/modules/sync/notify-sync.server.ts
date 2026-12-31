import { Effect } from 'effect'
import { attempt } from '@/server/attempt'
import { SyncRepository, type SyncClockState } from './sync.repository.server'

// Tells the open tabs of every organization that changed after `before` to read their changes.
// When the ledger rotated to a new epoch or regressed within the same epoch, rotates if needed and notifies
// every organization so connected tabs outside the recent tail also drop pre-restore state. When `before` was
// unavailable, scans the recent tail and includes any request-scoped organization.
export const notifySync = (env: Cloudflare.Env, before?: SyncClockState, fallbackOrganizationId?: string) =>
  Effect.gen(function* () {
    const repo = yield* SyncRepository
    const initial = yield* repo.clock()
    const regressedSameEpoch =
      before !== undefined && before.epoch === initial.epoch && before.syncId > initial.syncId
    const { syncId: latest, epoch } = regressedSameEpoch ? yield* repo.rotateEpoch() : initial
    const epochChanged = regressedSameEpoch || (before !== undefined && before.epoch !== epoch)
    const degraded = before === undefined || epochChanged || before.syncId > latest
    const changed = epochChanged
      ? yield* repo.allOrganizations()
      : yield* repo.changedSince(degraded ? Math.max(0, latest - 10_000) : before.syncId)
    const targets = new Map(changed.map(({ organizationId, syncId }) => [organizationId, syncId]))
    if (degraded && fallbackOrganizationId && !targets.has(fallbackOrganizationId))
      targets.set(fallbackOrganizationId, latest)
    yield* Effect.forEach(
      targets,
      ([organizationId, syncId]) =>
        attempt(() =>
          env.ORGANIZATION_SYNC.getByName(organizationId).fetch('https://organization-sync/', {
            method: 'POST',
            body: `${epoch}:${syncId}`,
          }),
        ),
      { concurrency: 32, discard: true },
    )
  })
