import { addDays, subDays } from 'date-fns'
import { randomToken } from '@/server/random-token'
import { systemActor } from '@/modules/audit/system-actor'
import type { domain } from '@/modules/domains/domain.table'
import type { link, linkAlias, linkTag } from '@/modules/links/link.table'
import type { LinkPreview } from '@/modules/links/link-preview.schema'

export type ExampleWorkspace = {
  domain: typeof domain.$inferInsert
  links: Array<typeof link.$inferInsert>
  tags: Array<typeof linkTag.$inferInsert>
  aliases: Array<typeof linkAlias.$inferInsert>
}

type Example = {
  slug: string
  title: string
  // What the example demonstrates, shown in its note.
  about: string
  destination: string
  tags: string[]
  ageDays: number
  ios?: string
  android?: string
  geo?: Record<string, string>
  preview?: LinkPreview
  passwordProtected?: boolean
  // Negative values expired that many days ago.
  expiresInDays?: number
  archivedDaysAgo?: number
  // Earlier addresses that keep redirecting to the link.
  aliases?: string[]
}

// The published password of the protected example: "example". A fixed salt is fine for a public password.
const examplePasswordHash =
  'scrypt$32768$8$3$ce01fec0f6d139a8e9b42f04c35af51b$264b81d78fe89b83c9c9cf73bb564f620311612355442a46ee8157b0145b235e'
const notice = 'Example links never redirect. Delete them whenever you like.'
const examples: Example[] = [
  {
    slug: 'everywhere',
    title: 'Example: every rule together',
    about:
      'Expiry, device and country rules plus a social preview on one link: open its route to see them in order.',
    destination: 'https://example.com/app',
    tags: ['app', 'launch'],
    ageDays: 1,
    expiresInDays: 90,
    ios: 'https://apps.apple.com/app/id1234567890',
    android: 'https://play.google.com/store/apps/details?id=com.example.app',
    geo: { GB: 'https://example.com/uk/app', CA: 'https://example.com/ca/app' },
    preview: {
      title: 'Get the app',
      description: 'One link for every store, country and social card.',
      image: null,
    },
  },
  {
    slug: 'launch',
    title: 'Example: product launch',
    about:
      'Country rules send visitors to a localized page, crawlers get a preview card, and /release still redirects here.',
    destination: 'https://example.com/launch?utm_source=social&utm_medium=organic&utm_campaign=launch',
    tags: ['launch', 'marketing'],
    ageDays: 3,
    geo: {
      DE: 'https://example.com/de/launch',
      FR: 'https://example.com/fr/launch',
      JP: 'https://example.com/ja/launch',
      BR: 'https://example.com/pt-br/launch',
    },
    preview: {
      title: 'Introducing the new release',
      description: 'Everything that shipped this season, in one place.',
      image: null,
    },
    aliases: ['release'],
  },
  {
    slug: 'webinar',
    title: 'Example: live webinar',
    about: 'A social preview card for chat apps and a registration window that closes in three weeks.',
    destination: 'https://www.youtube.com/',
    tags: ['events'],
    ageDays: 6,
    expiresInDays: 21,
    preview: {
      title: 'Live: shipping faster with short links',
      description: 'Join the session and bring your questions.',
      image: null,
    },
  },
  {
    slug: 'app',
    title: 'Example: mobile app download',
    about: 'Device rules send iPhone visitors to the App Store and Android visitors to Google Play.',
    destination: 'https://example.com/download',
    tags: ['app'],
    ageDays: 9,
    ios: 'https://apps.apple.com/app/id1234567890',
    android: 'https://play.google.com/store/apps/details?id=com.example.app',
  },
  {
    slug: 'newsletter',
    title: 'Example: newsletter campaign',
    about: 'Every UTM parameter set, so campaign reports can attribute each click.',
    destination:
      'https://example.com/?utm_source=newsletter&utm_medium=email&utm_campaign=october&utm_term=short-links&utm_content=header',
    tags: ['marketing', 'email'],
    ageDays: 12,
  },
  {
    slug: 'offer',
    title: 'Example: limited-time offer',
    about: 'Expires in five days; afterwards visitors see the unavailable page or the domain fallback.',
    destination: 'https://example.com/offer',
    tags: ['marketing'],
    ageDays: 20,
    expiresInDays: 5,
  },
  {
    slug: 'investor-update',
    title: 'Example: investor update',
    about: 'Visitors enter a password before continuing. The password is "example".',
    destination: 'https://example.com/updates/q3',
    tags: ['private'],
    ageDays: 26,
    passwordProtected: true,
  },
  {
    slug: 'changelog',
    title: 'Example: changelog',
    about: 'A plain evergreen link with no rules.',
    destination: 'https://github.com/',
    tags: ['docs'],
    ageDays: 45,
  },
  {
    slug: 'docs',
    title: 'Example: product documentation',
    about: 'Renamed from /help, which keeps redirecting here until you remove it.',
    destination: 'https://developer.mozilla.org/',
    tags: ['docs'],
    ageDays: 60,
    aliases: ['help'],
  },
  {
    slug: 'spring-sale',
    title: 'Example: spring sale',
    about: 'Expired ten days ago. Extend the expiry to bring it back.',
    destination: 'https://example.com/sale',
    tags: ['marketing'],
    ageDays: 75,
    expiresInDays: -10,
  },
  {
    slug: 'summit',
    title: 'Example: past event',
    about: 'Archived a month ago, after the event. Restore it to make it resolve again.',
    destination: 'https://example.org/summit',
    tags: ['events'],
    ageDays: 120,
    archivedDaysAgo: 30,
  },
  {
    slug: 'x7kp2q',
    title: '',
    about: 'An untitled link with a generated short code and a long destination.',
    destination:
      'https://example.com/blog/2026/10/how-we-plan-releases-across-time-zones?ref=share&lang=en#comments',
    tags: [],
    ageDays: 140,
  },
]

// Sample data for a new workspace. The reserved .example TLD never resolves, so its links cannot serve.
export function exampleWorkspace(organizationId: string, now: number): ExampleWorkspace {
  const domainId = crypto.randomUUID()
  const links = examples.map((example) => {
    const createdAt = subDays(now, example.ageDays).getTime()
    return {
      id: crypto.randomUUID(),
      organizationId,
      domainId,
      slug: example.slug,
      destination: example.destination,
      passwordHash: example.passwordProtected ? examplePasswordHash : null,
      ios: example.ios ?? null,
      android: example.android ?? null,
      geo: example.geo ?? {},
      preview: example.preview ?? null,
      title: example.title,
      note: `${example.about} ${notice}`,
      archivedAt:
        example.archivedDaysAgo === undefined ? null : subDays(now, example.archivedDaysAgo).getTime(),
      expiresAt: example.expiresInDays === undefined ? null : addDays(now, example.expiresInDays).getTime(),
      createdByType: systemActor.type,
      createdById: systemActor.id,
      createdByName: systemActor.name,
      createdAt,
      updatedAt: createdAt,
    }
  })
  return {
    domain: {
      id: domainId,
      organizationId,
      hostname: `go-${randomToken(4)}.example`,
      provider: 'example',
      ownershipToken: randomToken(24),
      // Disabled and unverified: never ready, checked or made default.
      enabled: false,
      nextCheckAt: now,
      createdAt: now,
    },
    links,
    tags: links.flatMap((record, index) =>
      ['example', ...examples[index].tags].map((tag) => ({ linkId: record.id, organizationId, tag })),
    ),
    aliases: links.flatMap((record, index) =>
      (examples[index].aliases ?? []).map((slug) => ({
        domainId,
        slug,
        linkId: record.id,
        organizationId,
        createdAt: now,
      })),
    ),
  }
}
