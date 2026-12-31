import { Schema } from 'effect'

export const DomainInput = Schema.Struct({
  hostname: Schema.String.pipe(Schema.check(Schema.isMaxLength(253))),
  provider: Schema.Literals(['cloudflare-worker', 'cloudflare-saas', 'cloudflare-route']),
  basePath: Schema.optional(Schema.String.pipe(Schema.check(Schema.isMaxLength(129)))),
})
