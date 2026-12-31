import { and, asc, eq, ne } from 'drizzle-orm'
import { attempt } from '@/server/attempt'
import type { Database } from '@/server/db.server'
import { domain } from '@/modules/domains/domain.table'
import { link } from '@/modules/links/link.table'
import type { ExampleTrafficLink } from './example-clicks'

// Reads the example links that sample traffic is invented for, and whether the workspace owns a real domain.
export const readExampleTraffic = (db: Database, org: string) =>
  attempt(async (): Promise<{ links: ExampleTrafficLink[]; ownDomain: boolean }> => {
    const [rows, own] = await db.batch([
      db
        .select({
          id: link.id,
          domainId: link.domainId,
          slug: link.slug,
          destination: link.destination,
          ios: link.ios,
          android: link.android,
          geo: link.geo,
          passwordHash: link.passwordHash,
          preview: link.preview,
          createdAt: link.createdAt,
          archivedAt: link.archivedAt,
          expiresAt: link.expiresAt,
        })
        .from(link)
        .innerJoin(domain, eq(link.domainId, domain.id))
        .where(and(eq(link.organizationId, org), eq(domain.provider, 'example')))
        .orderBy(asc(link.id)),
      db
        .select({ id: domain.id })
        .from(domain)
        .where(and(eq(domain.organizationId, org), ne(domain.provider, 'example')))
        .limit(1),
    ])
    return {
      links: rows.map(({ passwordHash, preview, ...record }) => ({
        ...record,
        passwordProtected: passwordHash !== null,
        preview: preview !== null,
      })),
      ownDomain: own.length > 0,
    }
  })
