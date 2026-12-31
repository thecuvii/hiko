import { Schema } from 'effect'

const count = Schema.Number.pipe(Schema.check(Schema.isInt()), Schema.check(Schema.isGreaterThanOrEqualTo(0)))

export const DevtoolsCountsSchema = Schema.Struct({
  links: count,
  domains: count,
  members: count,
  templates: count,
  activity: count,
  invitations: count,
  keys: count,
  aliases: count,
  inviteLinks: count,
  shares: count,
  checks: count,
  tags: count,
})

export const DevtoolsSessionSchema = Schema.Struct({ organizationId: Schema.Literal('demo-northstar') })
