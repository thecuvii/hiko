import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { Analytics } from './analytics.service.server'

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0)

// Human clicks per day over the last 7 days in the time zone for each domain, totalled from its links' cached daily
// series, with its three busiest links. Domains without clicks are left out; null when analytics are unavailable.
export const getDomainTraffic = (timeZone: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('analytics:read')
    const series = yield* (yield* Analytics).daily(actor.organizationId, timeZone)
    if (!series) return { items: null }
    const links = yield* (yield* LinkRepository).domainLinks(actor.organizationId)
    const domains = new Map<
      string,
      { daily: number[]; links: Array<{ id: string; slug: string; perDay: number }> }
    >()
    for (const link of links) {
      const week = series[link.id]?.slice(-7)
      if (!week) continue
      const domain = domains.get(link.domainId) ?? { daily: Array.from({ length: 7 }, () => 0), links: [] }
      week.forEach((clicks, index) => (domain.daily[index] += clicks))
      domain.links.push({ id: link.id, slug: link.slug, perDay: sum(week) / 7 })
      domains.set(link.domainId, domain)
    }
    return {
      items: Array.from(domains, ([id, domain]) => ({
        id,
        daily: domain.daily,
        perDay: sum(domain.daily) / 7,
        top: domain.links.sort((a, b) => b.perDay - a.perDay).slice(0, 3),
      })),
    }
  })
