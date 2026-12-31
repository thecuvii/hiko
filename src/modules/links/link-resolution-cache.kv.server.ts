import { Effect, Option, Schema } from 'effect'
import { linkCacheStatus } from './link-cache-status.server'
import { LinkInput } from './link.schema'
import { LinkPreview } from './link-preview.schema'
import { LinkWorkflow } from './link-workflow.schema'
import type { LinkLookup } from './link.repository.server'

type Address = { hostname: string; basePath: string; slug: string }
const lifetime = 30_000
const encoder = new TextEncoder()
const Snapshot = Schema.Struct({
  id: Schema.String,
  organizationId: Schema.String,
  domainId: Schema.String,
  hostname: Schema.String,
  basePath: Schema.String,
  slug: Schema.String,
  destination: LinkInput.fields.destination,
  workflow: LinkWorkflow,
  ios: Schema.NullOr(LinkInput.fields.destination),
  android: Schema.NullOr(LinkInput.fields.destination),
  geo: Schema.Record(Schema.String, LinkInput.fields.destination),
  preview: Schema.NullOr(LinkPreview),
  passwordProtected: Schema.Boolean,
  passwordHash: Schema.NullOr(Schema.String),
  archivedAt: Schema.NullOr(Schema.Number),
  expiresAt: Schema.NullOr(Schema.Number),
}).pipe(
  Schema.check(Schema.makeFilter((record) => record.passwordProtected === (record.passwordHash !== null))),
)
// A found link with its domain's fallback, used when the link is gone; misses are kept per data center instead.
const Entry = Schema.Struct({
  readAt: Schema.Number,
  address: Schema.Struct({ hostname: Schema.String, basePath: Schema.String, slug: Schema.String }),
  link: Snapshot,
  fallbackUrl: Schema.NullOr(LinkInput.fields.destination),
  domainId: Schema.String,
})
const domainKey = async (address: Pick<Address, 'hostname' | 'basePath'>) =>
  `link-resolution:${new Uint8Array(
    await crypto.subtle.digest(
      'SHA-256',
      encoder.encode(JSON.stringify([address.hostname, address.basePath])),
    ),
  ).toHex()}`

// KV is disposable acceleration, never the authority for writes or a cache of HTTP responses.
export const linkResolutionCacheKV = (namespace?: KVNamespace) => {
  const bestEffort = <A>(operation: string, work: () => Promise<A>) =>
    Effect.tryPromise({ try: work, catch: () => undefined }).pipe(
      Effect.catch(() => linkCacheStatus(operation, 'unavailable').pipe(Effect.as(undefined))),
    )
  return {
    enabled: Boolean(namespace),
    // Null when nothing usable is cached.
    read: (address: Address): Effect.Effect<LinkLookup | null> =>
      Effect.gen(function* () {
        if (!namespace) {
          yield* linkCacheStatus('read', 'disabled')
          return null
        }
        const result = yield* bestEffort('read', async () => {
          const prefix = await domainKey(address)
          const key = `${prefix}:${address.slug}`
          const addressMarker = `${key}:inv`
          // Fetch the snapshot, domain marker, and address marker together, without a D1 read on a hit.
          const values = await namespace.get<unknown>([key, prefix, addressMarker], {
            type: 'json',
            cacheTtl: 30,
          })
          const decoded = Schema.decodeUnknownOption(Entry)(values.get(key))
          if (Option.isNone(decoded)) return null
          const { readAt, address: cached, link, fallbackUrl, domainId } = decoded.value
          const domainInvalidatedAt = values.get(prefix)
          const addressInvalidatedAt = values.get(addressMarker)
          const now = Date.now()
          const invalidated = (marker: unknown) =>
            marker !== null &&
            marker !== undefined &&
            (typeof marker !== 'number' || !Number.isFinite(marker) || marker >= readAt)
          if (
            !Number.isFinite(readAt) ||
            readAt > now ||
            now >= readAt + lifetime ||
            invalidated(domainInvalidatedAt) ||
            invalidated(addressInvalidatedAt) ||
            cached.hostname !== address.hostname ||
            cached.basePath !== address.basePath ||
            cached.slug !== address.slug
          )
            return null
          return { link, fallbackUrl, domainId }
        })
        if (result !== undefined) yield* linkCacheStatus('read', result ? 'hit' : 'miss')
        return result ?? null
      }),
    write: (address: Address, lookup: Extract<LinkLookup, { domainId: string }>, readAt: number) =>
      !namespace
        ? Effect.void
        : bestEffort('write', async () => {
            // A late cache fill cannot extend an old snapshot's lifetime past its original D1 read.
            if (Date.now() >= readAt + lifetime) return
            const entry = Schema.decodeUnknownSync(Entry)({
              readAt,
              address: { hostname: address.hostname, basePath: address.basePath, slug: address.slug },
              ...lookup,
            })
            const prefix = await domainKey(address)
            await namespace.put(`${prefix}:${address.slug}`, JSON.stringify(entry), {
              // KV expiration is at least 60s; the entry itself enforces the shorter 30s lifetime.
              expirationTtl: 60,
            })
          }).pipe(Effect.asVoid),
    invalidate: (addresses: readonly Address[]) =>
      !namespace
        ? Effect.void
        : bestEffort('invalidate', async () => {
            const keys = await Promise.all(
              addresses.map(async (address) => `${await domainKey(address)}:${address.slug}`),
            )
            return [...new Set(keys)]
          }).pipe(
            Effect.flatMap((keys) => {
              const marker = JSON.stringify(Date.now())
              return Effect.forEach(
                keys ?? [],
                (key) =>
                  // Write a per-address marker so a late cache fill from a pre-write read is rejected.
                  bestEffort('invalidate', () =>
                    Promise.all([
                      namespace.put(`${key}:inv`, marker, { expirationTtl: 60 }),
                      namespace.delete(key),
                    ]),
                  ),
                {
                  concurrency: 5,
                  discard: true,
                },
              )
            }),
          ),
    invalidateDomain: (address: Pick<Address, 'hostname' | 'basePath'>) =>
      !namespace
        ? Effect.void
        : bestEffort('invalidate', async () => {
            // One marker invalidates the domain without listing or deleting all of its short codes.
            await namespace.put(await domainKey(address), JSON.stringify(Date.now()), { expirationTtl: 60 })
          }).pipe(Effect.asVoid),
  }
}
