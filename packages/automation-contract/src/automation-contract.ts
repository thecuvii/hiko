import { Type } from '@sinclair/typebox'
import type { TSchema } from '@sinclair/typebox'

const Id = Type.String({ minLength: 1, maxLength: 200 })
const TimeZone = Type.String({ minLength: 1, maxLength: 64, default: 'UTC' })
const Destination = Type.String({ minLength: 1, maxLength: 4096 })
const NullableTime = Type.Union([Type.Integer({ minimum: 1 }), Type.Null()])
const Workflow = Type.Object(
  {
    entry: Type.String(),
    nodes: Type.Array(
      Type.Object(
        {
          id: Type.String(),
          type: Type.Union(
            (
              [
                'entry',
                'expiry',
                'password',
                'preview',
                'device',
                'country',
                'destination',
                'response',
              ] as const
            ).map((type) => Type.Literal(type)),
          ),
          key: Type.Optional(Type.String()),
        },
        { additionalProperties: false },
      ),
    ),
    edges: Type.Array(
      Type.Object(
        { source: Type.String(), port: Type.String(), target: Type.String() },
        { additionalProperties: false },
      ),
    ),
  },
  { additionalProperties: false },
)
const Preview = Type.Object(
  {
    title: Type.String({ minLength: 1, maxLength: 200 }),
    description: Type.String({ maxLength: 500 }),
    image: Type.Union([Destination, Type.Null()]),
  },
  { additionalProperties: false },
)
const LinkInput = Type.Object(
  {
    domainId: Id,
    destination: Destination,
    workflow: Type.Optional(Workflow),
    slug: Type.Optional(Type.String({ maxLength: 64 })),
    title: Type.Optional(Type.String({ maxLength: 200 })),
    note: Type.Optional(Type.String({ maxLength: 2000 })),
    tags: Type.Optional(Type.Array(Type.String({ minLength: 1, maxLength: 32 }), { maxItems: 20 })),
    expiresAt: Type.Optional(NullableTime),
    password: Type.Optional(Type.Union([Type.String({ minLength: 8, maxLength: 128 }), Type.Null()])),
    ios: Type.Optional(Type.Union([Destination, Type.Null()])),
    android: Type.Optional(Type.Union([Destination, Type.Null()])),
    geo: Type.Optional(
      Type.Record(Type.String({ pattern: '^[A-Z]{2}$' }), Destination, { maxProperties: 50 }),
    ),
    preview: Type.Optional(Type.Union([Preview, Type.Null()])),
  },
  { additionalProperties: false },
)
const Link = Type.Object(
  {
    id: Id,
    organizationId: Id,
    domainId: Id,
    hostname: Type.String(),
    basePath: Type.String(),
    slug: Type.String(),
    shortUrl: Type.String(),
    destination: Type.String(),
    workflow: Type.Union([Workflow, Type.Null()]),
    title: Type.String(),
    note: Type.String(),
    tags: Type.Array(Type.String()),
    passwordProtected: Type.Boolean(),
    ios: Type.Union([Type.String(), Type.Null()]),
    android: Type.Union([Type.String(), Type.Null()]),
    geo: Type.Record(Type.String(), Type.String()),
    preview: Type.Union([Preview, Type.Null()]),
    archivedAt: NullableTime,
    expiresAt: NullableTime,
    version: Type.Integer({ minimum: 1 }),
    createdAt: Type.Integer(),
    updatedAt: Type.Integer(),
    example: Type.Boolean(),
  },
  { additionalProperties: false },
)
const LinkResult = Type.Object({ item: Link }, { additionalProperties: false })
const LinkSummary = Type.Pick(Link, [
  'id',
  'organizationId',
  'domainId',
  'hostname',
  'basePath',
  'slug',
  'shortUrl',
  'destination',
  'title',
  'tags',
  'passwordProtected',
  'archivedAt',
  'expiresAt',
  'version',
  'createdAt',
  'updatedAt',
  'example',
])
const AnalyticsValue = Type.String({ minLength: 1, maxLength: 200 })
const UtmValue = Type.String({ maxLength: 202 })
const dimensions = [
  'linkId',
  'referrer',
  'country',
  'device',
  'browser',
  'os',
  'utmSource',
  'utmMedium',
  'utmCampaign',
  'utmTerm',
  'utmContent',
] as const
const Dimension = Type.Union(dimensions.map((dimension) => Type.Literal(dimension)))
const Totals = Type.Object(
  { visits: Type.Number(), visitors: Type.Number() },
  { additionalProperties: false },
)
const Breakdown = Type.Array(
  Type.Object(
    { value: Type.String(), label: Type.String(), visits: Type.Number() },
    { additionalProperties: false },
  ),
)

// Transports share these bounds; canonical business validators still own URL, country and time rules.
export const automationContract = {
  whoami: {
    input: Type.Object({}, { additionalProperties: false }),
    output: Type.Object(
      {
        organizationId: Id,
        apiKey: Type.Object(
          { id: Id, name: Type.String(), scopes: Type.Array(Type.String()) },
          { additionalProperties: false },
        ),
      },
      { additionalProperties: false },
    ),
    scope: 'links:read',
    description: 'Read the API key identity, organization and granted scopes.',
    readOnly: true,
  },
  list_links: {
    input: Type.Object(
      {
        search: Type.Optional(Type.String({ maxLength: 200 })),
        domainId: Type.Optional(Id),
        tags: Type.Optional(Type.Array(Type.String({ minLength: 1, maxLength: 32 }), { maxItems: 20 })),
        creator: Type.Optional(Id),
        status: Type.Optional(
          Type.Union([
            Type.Literal('all'),
            Type.Literal('active'),
            Type.Literal('expired'),
            Type.Literal('archived'),
          ]),
        ),
        sort: Type.Optional(
          Type.Union([
            Type.Literal('newest'),
            Type.Literal('name'),
            Type.Literal('clicks'),
            Type.Literal('change'),
          ]),
        ),
        page: Type.Optional(Type.Integer({ minimum: 1, maximum: 10000 })),
        pageSize: Type.Optional(Type.Union([Type.Literal(25), Type.Literal(50), Type.Literal(100)])),
        tz: Type.Optional(TimeZone),
      },
      { additionalProperties: false },
    ),
    output: Type.Object(
      {
        items: Type.Array(LinkSummary, { maxItems: 100 }),
        total: Type.Integer(),
        page: Type.Integer(),
        pageSize: Type.Integer(),
        unranked: Type.Boolean(),
      },
      { additionalProperties: false },
    ),
    scope: 'links:read',
    description:
      'List links with filters and pagination. Click and change sorting also requires analytics:read.',
    readOnly: true,
  },
  get_link: {
    input: Type.Object({ id: Id }, { additionalProperties: false }),
    output: LinkResult,
    scope: 'links:read',
    description: 'Read one link, including its version for a subsequent update.',
    readOnly: true,
  },
  create_link: {
    input: LinkInput,
    output: LinkResult,
    scope: 'links:write',
    description: 'Create a short link on an active verified domain. Passwords are write-only.',
    readOnly: false,
  },
  update_link: {
    input: Type.Object(
      { id: Id, version: Type.Integer({ minimum: 1 }), input: LinkInput },
      { additionalProperties: false },
    ),
    output: LinkResult,
    scope: 'links:write',
    description:
      'Update a link using its current version. On conflict, read it again before retrying. Omitted optional fields are preserved.',
    readOnly: false,
  },
  delete_link: {
    input: Type.Object({ id: Id }, { additionalProperties: false }),
    output: Type.Object({ ok: Type.Literal(true), id: Id }, { additionalProperties: false }),
    scope: 'links:write',
    description: 'Permanently delete one link.',
    readOnly: false,
  },
  list_domains: {
    input: Type.Object({ tz: Type.Optional(TimeZone) }, { additionalProperties: false }),
    output: Type.Object(
      {
        items: Type.Array(
          Type.Object(
            {
              id: Id,
              hostname: Type.String(),
              basePath: Type.String(),
              address: Type.String(),
              method: Type.Union([
                Type.Literal('cname'),
                Type.Literal('zone'),
                Type.Literal('route'),
                Type.Literal('example'),
              ]),
              state: Type.Union([
                Type.Literal('setup'),
                Type.Literal('active'),
                Type.Literal('attention'),
                Type.Literal('paused'),
                Type.Literal('deleting'),
                Type.Literal('example'),
              ]),
              serving: Type.Boolean(),
              enabled: Type.Boolean(),
              isDefault: Type.Boolean(),
              linkCount: Type.Integer(),
              activeLinkCount: Type.Integer(),
            },
            { additionalProperties: false },
          ),
        ),
        available: Type.Array(
          Type.Union([
            Type.Literal('cloudflare-worker'),
            Type.Literal('cloudflare-route'),
            Type.Literal('cloudflare-saas'),
            Type.Literal('example'),
          ]),
        ),
      },
      { additionalProperties: false },
    ),
    scope: 'domains:read',
    description: 'List connected domains and their readiness, without provider ownership credentials.',
    readOnly: true,
  },
  get_analytics: {
    input: Type.Object(
      {
        range: Type.Optional(
          Type.Union(
            [
              Type.Literal('24h'),
              Type.Literal('3d'),
              Type.Literal('7d'),
              Type.Literal('30d'),
              Type.Literal('90d'),
              Type.Literal('custom'),
            ],
            { default: '7d' },
          ),
        ),
        tz: Type.Optional(TimeZone),
        from: Type.Optional(Type.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' })),
        to: Type.Optional(Type.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' })),
        domainId: Type.Optional(AnalyticsValue),
        linkId: Type.Optional(AnalyticsValue),
        referrer: Type.Optional(AnalyticsValue),
        country: Type.Optional(AnalyticsValue),
        device: Type.Optional(AnalyticsValue),
        browser: Type.Optional(AnalyticsValue),
        os: Type.Optional(AnalyticsValue),
        utmSource: Type.Optional(UtmValue),
        utmMedium: Type.Optional(UtmValue),
        utmCampaign: Type.Optional(UtmValue),
        utmTerm: Type.Optional(UtmValue),
        utmContent: Type.Optional(UtmValue),
        bots: Type.Optional(Type.Boolean()),
      },
      { additionalProperties: false },
    ),
    output: Type.Object(
      {
        available: Type.Boolean(),
        sampled: Type.Boolean(),
        bucket: Type.Union([Type.Literal('hour'), Type.Literal('day')]),
        current: Totals,
        previous: Type.Union([Totals, Type.Null()]),
        excluded: Type.Number(),
        series: Type.Array(
          Type.Object(
            { bucket: Type.String(), visits: Type.Number(), visitors: Type.Number() },
            { additionalProperties: false },
          ),
        ),
        breakdowns: Type.Object(
          Object.fromEntries(dimensions.map((dimension) => [dimension, Breakdown])) as Record<
            (typeof dimensions)[number],
            typeof Breakdown
          >,
          { additionalProperties: false },
        ),
        filters: Type.Array(
          Type.Object(
            { dimension: Dimension, value: Type.String(), label: Type.String() },
            { additionalProperties: false },
          ),
        ),
      },
      { additionalProperties: false },
    ),
    scope: 'analytics:read',
    description:
      'Read aggregate click analytics within the retained 90-day window. Unavailable data is not zero traffic.',
    readOnly: true,
  },
} as const satisfies Record<
  string,
  { input: TSchema; output: TSchema; scope: string; description: string; readOnly: boolean }
>

export type AutomationOperation = keyof typeof automationContract
