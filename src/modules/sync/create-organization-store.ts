import type { LinkRecord } from '@/modules/links/link.schema'
import type { DomainView } from '@/modules/domains/domain-view'
import { ApiError } from '@/modules/api/api-error'
import { viewerTimeZone } from '@/modules/analytics/viewer-time-zone'
import { createFeed } from './create-feed'
import { linkStatsKey } from './link-stats-key'
import { fetchSyncChanges } from './fetch-sync-changes'
import { readSyncSnapshot } from './read-sync-snapshot'
import { writeSyncSnapshot } from './write-sync-snapshot'
import type { SyncEntity } from './sync-entities'
import type { SyncPage } from './sync-page'

type Roster = NonNullable<SyncPage['roster']>
export type UtmTemplate = NonNullable<SyncPage['utmTemplates']>[number]
export type ApiKey = NonNullable<SyncPage['apiKeys']>[number]
export type Member = Roster['members'][number]
export type Invitation = Roster['invitations'][number]
export type InviteLink = Roster['links'][number]
// Human visits in the last 30 days and per day in a time zone (oldest first, today last). Analytics, not the
// database, owns them, so the queries that read them write them here.
export type LinkStats = { id: string; timeZone: string; clicks: number; daily: number[] }
export type SyncStatus = {
  // Every entity has been read once.
  ready: boolean
  // The last read failed; reads retry until one succeeds or access is gone.
  error: Error | null
  // Entities the signed-in member's role may not read.
  denied: ReadonlySet<SyncEntity>
  // Domain providers this instance can connect.
  domainProviders: NonNullable<SyncPage['domains']>['available']
}

const backoff = [1_000, 2_000, 5_000, 10_000, 30_000]
// The signed-in person lost access, such as by being removed or signing out elsewhere.
const revoked = new Set(['UNAUTHORIZED', 'FORBIDDEN', 'NOT_FOUND'])

// An organization's data as this tab knows it. One read pages through every change since the last; the
// organization's socket says when to read again, and so do focus and reconnects. Entities read through
// queries are reported stale instead; lost access ends sync and is reported once. Each complete read is kept
// as a snapshot under snapshotKey, so the next visit shows it at once and reads only what changed since.
export function createOrganizationStore(
  organizationId: string,
  {
    snapshotKey,
    onStale,
    onReset,
    onRevoked,
  }: {
    snapshotKey: string
    onStale: (entity: SyncEntity) => void
    onReset?: () => void
    onRevoked: () => void
  },
) {
  const feed = <T extends object>(name: string, getKey: (item: T) => string) =>
    createFeed<T>(`${organizationId}/${name}`, getKey)
  const byId = (item: { id: string }) => item.id
  const feeds = {
    links: feed<LinkRecord>('links', byId),
    domains: feed<DomainView>('domains', byId),
    utmTemplates: feed<UtmTemplate>('utm-templates', byId),
    apiKeys: feed<ApiKey>('api-keys', byId),
    members: feed<Member>('members', byId),
    invitations: feed<Invitation>('invitations', byId),
    inviteLinks: feed<InviteLink>('invite-links', byId),
  }
  const linkStats = feed<LinkStats>('link-stats', (item) => linkStatsKey(item.timeZone, item.id))
  linkStats.markReady()

  let status: SyncStatus = { ready: false, error: null, denied: new Set(), domainProviders: [] }
  const listeners = new Set<() => void>()
  const setStatus = (next: Partial<SyncStatus>) => {
    status = { ...status, ...next }
    for (const listener of listeners) listener()
  }
  let settle = () => {}
  // Resolves once the first read succeeds or fails, so loaders never wait on retries.
  const settled = new Promise<void>((resolve) => (settle = resolve))

  // Records changed since the last snapshot.
  let dirty = false
  const apply = (page: SyncPage, stale?: Set<SyncEntity>) => {
    const changed = (wrote: boolean) => (dirty ||= wrote)
    changed(feeds.links.upsert(page.links.items, page.links.removed))
    const denied = new Set(status.denied)
    // Undefined: unchanged. Null: the role may not read it, so nothing shows.
    const read = <T>(entity: SyncEntity, value: T | null | undefined, write: (value: T | null) => void) => {
      if (value === undefined) return
      if (value === null) denied.add(entity)
      else denied.delete(entity)
      write(value)
    }
    read('domains', page.domains, (value) => {
      changed(feeds.domains.replace(value?.items ?? []))
      if (value) setStatus({ domainProviders: value.available })
    })
    read('utmTemplates', page.utmTemplates, (value) => changed(feeds.utmTemplates.replace(value ?? [])))
    read('apiKeys', page.apiKeys, (value) => changed(feeds.apiKeys.replace(value ?? [])))
    read('roster', page.roster, (value) => {
      changed(feeds.members.replace(value?.members ?? []))
      changed(feeds.invitations.replace(value?.invitations ?? []))
      changed(feeds.inviteLinks.replace(value?.links ?? []))
    })
    setStatus({ denied })
    if (stale && !resetQueries && !resetLinks) for (const entity of page.stale) stale.add(entity)
  }

  const controller = new AbortController()
  let cursor = 0
  let epoch: string | undefined
  let zone = ''
  let role: SyncPage['role'] | undefined
  // Every entity has been read once, from the server or a snapshot.
  const becomeReady = () => {
    if (!status.ready) for (const item of Object.values(feeds)) item.markReady()
    setStatus({ ready: true, error: null })
    settle()
  }
  // The whole store as a first read would carry it; entities the role may not read stay null.
  const snapshotPage = (role: SyncPage['role']): SyncPage => {
    const unless = <T>(entity: SyncEntity, value: T) => (status.denied.has(entity) ? null : value)
    return {
      syncId: cursor,
      epoch: epoch ?? '',
      more: false,
      role,
      links: { items: feeds.links.rows(), removed: [] },
      domains: unless('domains', { items: feeds.domains.rows(), available: status.domainProviders }),
      utmTemplates: unless('utmTemplates', feeds.utmTemplates.rows()),
      apiKeys: unless('apiKeys', feeds.apiKeys.rows()),
      roster: unless('roster', {
        members: feeds.members.rows(),
        invitations: feeds.invitations.rows(),
        links: feeds.inviteLinks.rows(),
      }),
      stale: [],
    }
  }
  // Retained across retries until a full zero-cursor sweep reaches `!page.more`, so a failed later page cannot
  // strand ghost links from an earlier snapshot.
  let resetLinks = true
  let resetQueries = false
  const sweptLinks = new Set<string>()
  // Retained across retries too so an earlier page's stale markers are not lost if a later page fails.
  const pendingStale = new Set<SyncEntity>()
  // Where the stored snapshot stands; reads that changed nothing leave it alone.
  let saved = ''
  let saving: ReturnType<typeof setTimeout> | undefined
  // Reads come in bursts, such as after each change; one snapshot follows once they quiet down.
  const save = () => {
    clearTimeout(saving)
    saving = setTimeout(() => {
      const version = `${epoch ?? ''} ${cursor} ${zone} ${role}`
      if (running || resetLinks || !role || (!dirty && version === saved)) return
      dirty = false
      saved = version
      void writeSyncSnapshot(snapshotKey, { zone, page: snapshotPage(role) })
    }, 1_000)
  }
  const restored = readSyncSnapshot(snapshotKey).then((snapshot) => {
    if (!snapshot || controller.signal.aborted) return
    apply(snapshot.page)
    cursor = snapshot.page.syncId
    epoch = snapshot.page.epoch
    role = snapshot.page.role
    zone = snapshot.zone
    resetLinks = false
    sweptLinks.clear()
    saved = `${epoch ?? ''} ${cursor} ${zone} ${role}`
    dirty = false
    becomeReady()
  })
  // Time alone changes some sets, so a snapshot's sets are read again once before the store trusts its cursor.
  let full = true
  const pull = async () => {
    await restored
    const timeZone = viewerTimeZone()
    // Check history reads as calendar days in the viewer's zone; re-read sets without discarding synced links.
    if (timeZone !== zone) full = true
    zone = timeZone
    if (cursor === 0 && !resetLinks) {
      resetLinks = true
      sweptLinks.clear()
    }
    let pageFull = full
    for (;;) {
      const page = await fetchSyncChanges(organizationId, cursor, pageFull, timeZone, controller.signal)
      const changedEpoch = epoch !== undefined && page.epoch !== epoch
      const invalidated = Boolean((role && page.role !== role) || changedEpoch || page.syncId < cursor)
      if (invalidated) resetQueries = true
      // A role change, new ledger epoch or regressed clock restarts the sweep from zero.
      if (invalidated && cursor !== 0) {
        role = page.role
        epoch = page.epoch
        cursor = 0
        full = true
        pageFull = true
        resetLinks = true
        sweptLinks.clear()
        pendingStale.clear()
        continue
      }
      if (changedEpoch) {
        resetLinks = true
        sweptLinks.clear()
      }
      role = page.role
      epoch = page.epoch
      if (resetLinks) {
        for (const item of page.links.items) sweptLinks.add(item.id)
        for (const id of page.links.removed) sweptLinks.delete(id)
      }
      apply(page, pendingStale)
      cursor = page.syncId
      // Multi-page pulls read full set snapshots once on the first page, not on every subsequent page.
      pageFull = false
      if (!page.more) break
    }
    if (resetLinks) {
      const staleIds = feeds.links
        .rows()
        .map((item) => item.id)
        .filter((id) => !sweptLinks.has(id))
      if (staleIds.length && feeds.links.upsert([], staleIds)) dirty = true
      resetLinks = false
      sweptLinks.clear()
    }
    if (resetQueries) {
      resetQueries = false
      pendingStale.clear()
      linkStats.replace([])
      onReset?.()
    } else if (pendingStale.size) {
      const stale = [...pendingStale]
      pendingStale.clear()
      for (const entity of stale) onStale(entity)
    }
    full = false
    becomeReady()
    save()
  }

  let running: Promise<void> | undefined
  let queued: Promise<void> | undefined
  let explicitQueued = false
  let desiredSyncId = 0
  let desiredEpoch: string | undefined
  let failures = 0
  let retry: ReturnType<typeof setTimeout> | undefined
  // Resolves after a read that started after this call, so a caller sees its own change.
  const runSync = (explicit: boolean): Promise<void> => {
    if (controller.signal.aborted) return Promise.resolve()
    if (running) {
      if (explicit) explicitQueued = true
      return (queued ??= running.then(() => {
        const mustRun =
          explicitQueued ||
          desiredSyncId > cursor ||
          (desiredEpoch !== undefined && epoch !== undefined && desiredEpoch !== epoch)
        queued = undefined
        explicitQueued = false
        return mustRun ? runSync(false) : undefined
      }))
    }
    clearTimeout(retry)
    running = pull()
      .then(
        () => {
          failures = 0
        },
        (error: unknown) => {
          if (controller.signal.aborted) return
          const failure = error instanceof Error ? error : new Error('Sync failed.')
          if (failure instanceof ApiError && revoked.has(failure.code)) return onRevoked()
          setStatus({ error: failure })
          settle()
          retry = setTimeout(() => void runSync(true), backoff[Math.min(failures++, backoff.length - 1)])
        },
      )
      .finally(() => {
        running = undefined
      })
    return running
  }
  const sync = () => runSync(true)

  let socket: WebSocket | undefined
  let reconnects = 0
  let reconnect: ReturnType<typeof setTimeout> | undefined
  const connect = () => {
    const url = new URL(`/api/organizations/${encodeURIComponent(organizationId)}/sync/socket`, location.href)
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
    const next = new WebSocket(url)
    socket = next
    next.onopen = () => {
      // Changes made while the socket was down are read as soon as it is back.
      if (reconnects > 0) void sync()
      reconnects = 0
    }
    next.onmessage = (event) => {
      const message = String(event.data)
      const separator = message.indexOf(':')
      if (separator < 0) return
      const nextEpoch = message.slice(0, separator)
      const nextId = Number(message.slice(separator + 1))
      if (!Number.isFinite(nextId)) return
      if (nextEpoch !== desiredEpoch) {
        desiredEpoch = nextEpoch
        desiredSyncId = nextId
      } else if (nextId > desiredSyncId) desiredSyncId = nextId
      if ((epoch !== undefined && nextEpoch !== epoch) || nextId > cursor) void runSync(false)
    }
    next.onclose = () => {
      if (socket === next && !controller.signal.aborted)
        reconnect = setTimeout(connect, backoff[Math.min(reconnects++, backoff.length - 1)])
    }
  }
  const resume = () => {
    if (document.visibilityState !== 'visible') return
    void sync()
    if (socket?.readyState === WebSocket.CLOSED) {
      clearTimeout(reconnect)
      connect()
    }
  }
  document.addEventListener('visibilitychange', resume, { signal: controller.signal })
  window.addEventListener('online', resume, { signal: controller.signal })
  // Catches out-of-band ledger restores and missed socket updates while a tab stays open without writes.
  const heartbeat = setInterval(() => {
    if (document.visibilityState === 'visible' && !running) void sync()
  }, 60_000)
  heartbeat.unref?.()
  void sync()
  connect()

  return {
    snapshotKey,
    links: feeds.links.collection,
    domains: feeds.domains.collection,
    utmTemplates: feeds.utmTemplates.collection,
    apiKeys: feeds.apiKeys.collection,
    members: feeds.members.collection,
    invitations: feeds.invitations.collection,
    inviteLinks: feeds.inviteLinks.collection,
    linkStats: linkStats.collection,
    // Null when analytics are unavailable.
    writeLinkStats: (timeZone: string, items: ReadonlyArray<Omit<LinkStats, 'timeZone'>> | null) =>
      linkStats.upsert((items ?? []).map((item) => ({ ...item, timeZone }))),
    sync,
    settled,
    // Closed by an identity change; mounted readers keep it until they unmount, but it never reads again.
    get closed() {
      return controller.signal.aborted
    },
    status: {
      get: () => status,
      subscribe: (listener: () => void) => {
        listeners.add(listener)
        return () => {
          listeners.delete(listener)
        }
      },
    },
    dispose: () => {
      controller.abort()
      clearInterval(heartbeat)
      clearTimeout(retry)
      clearTimeout(reconnect)
      clearTimeout(saving)
      socket?.close()
      // A collection a mounted reader still uses stays until that reader unmounts.
      for (const item of [...Object.values(feeds), linkStats]) void item.collection.cleanup().catch(() => {})
    },
  }
}
