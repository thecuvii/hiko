import { Schema } from 'effect'
import { keyScopes } from './key-scopes'

export const KeyInput = Schema.Struct({
  name: Schema.Trim.pipe(Schema.check(Schema.isMinLength(1)), Schema.check(Schema.isMaxLength(100))),
  scopes: Schema.Array(Schema.Literals(keyScopes)).pipe(Schema.check(Schema.isMinLength(1))),
  expiresAt: Schema.optional(
    Schema.Number.pipe(Schema.check(Schema.isInt()), Schema.check(Schema.isGreaterThan(0))),
  ),
})
