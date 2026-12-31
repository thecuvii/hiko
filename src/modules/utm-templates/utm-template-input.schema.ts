import { Schema } from 'effect'

const Value = Schema.Trim.pipe(Schema.check(Schema.isMaxLength(200)))
export const UtmTemplateInput = Schema.Struct({
  name: Schema.Trim.pipe(Schema.check(Schema.isMinLength(1)), Schema.check(Schema.isMaxLength(80))),
  source: Value,
  medium: Value,
  campaign: Value,
  content: Value,
  term: Value,
})
