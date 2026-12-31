import { Effect } from 'effect'
import { LinkRepository } from './link.repository.server'
import type { AlertState, DestinationTarget } from './link.repository.server'
import type { LinkRecord } from './link.schema'
import { probeDestination } from './probe-destination.server'

type Status = NonNullable<LinkRecord['destinationStatus']>

// Most certain first, so a link reports the clearest of its failures.
const failures = ['missing', 'failing', 'unreachable'] as const
// Probes per run; a link whose destinations do not fit waits for the next run.
const budget = 100

// Every destination with its route branch, default first.
const destinationsOf = (target: DestinationTarget): Array<[string, string]> => [
  ['default', target.destination],
  ...(target.ios ? [['ios', target.ios] satisfies [string, string]] : []),
  ...(target.android ? [['android', target.android] satisfies [string, string]] : []),
  ...Object.entries(target.geo).map(([country, url]): [string, string] => [`geo:${country}`, url]),
]
const isFailure = (status: Status | null) => status !== null && status !== 'ok'
// A timeout can be a slow moment, so an unreachable destination is confirmed by the check after it; a 404 or
// server error is confirmed at once.
const confirmed = (status: Status | null, previous: Status | null) =>
  status === 'missing' || status === 'failing' || (status === 'unreachable' && isFailure(previous))
// A confirmed failure queues one alert until the destinations recover or change; an unsafe check keeps it.
const nextAlert = (target: DestinationTarget, status: Status | null): AlertState | null => {
  if (status === 'ok') return null
  if (target.destinationAlert === null && confirmed(status, target.destinationStatus)) return 'pending'
  return target.destinationAlert
}

// Each maintenance run looks at the links checked longest ago and probes every destination they can send
// visitors to (default, device and country), each distinct URL once, and records the worst finding per link
// with the branch it came from. Only production checks: its egress is public-only, while local runs could
// reach private addresses. Destination URLs stay out of logs; only counts are returned.
export const checkDestinations = (env: Cloudflare.Env) =>
  Effect.gen(function* () {
    if (env.ENVIRONMENT !== 'production') return { checked: 0, broken: 0, probed: 0 }
    const links = yield* LinkRepository
    const due = yield* links.staleDestinations(50)
    const picked: DestinationTarget[] = []
    const urls = new Set<string>()
    for (const target of due) {
      const added = [...new Set(destinationsOf(target).map(([, url]) => url))].filter((url) => !urls.has(url))
      if (picked.length && urls.size + added.length > budget) break
      picked.push(target)
      for (const url of added) urls.add(url)
    }
    const probed = new Map(
      yield* Effect.forEach(
        [...urls],
        (url) => Effect.map(probeDestination(url), (status): [string, Status | null] => [url, status]),
        { concurrency: 6 },
      ),
    )
    const checks = picked.map((target) => {
      const findings = destinationsOf(target).map(([branch, url]) => ({
        branch,
        status: probed.get(url) ?? null,
      }))
      const worst = failures
        .map((status) => findings.find((finding) => finding.status === status))
        .find((finding) => finding !== undefined)
      const status = worst?.status ?? (findings.some((finding) => finding.status === 'ok') ? 'ok' : null)
      return {
        ...target,
        status,
        failure: worst?.branch ?? null,
        alert: nextAlert(target, status),
      }
    })
    yield* links.saveDestinationChecks(checks, Date.now())
    return {
      checked: checks.length,
      broken: checks.filter((check) => isFailure(check.status)).length,
      probed: urls.size,
    }
  })
