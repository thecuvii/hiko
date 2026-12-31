import { Schema } from 'effect'
import { roles } from '@/modules/organizations/permissions'
import { DevtoolsCountsSchema, DevtoolsSessionSchema } from './devtools-api.schema'

export const DevtoolsUserSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  email: Schema.String,
  role: Schema.Literals(roles),
})

export const DevtoolsStatusSchema = Schema.Struct({
  ...DevtoolsSessionSchema.fields,
  enabled: Schema.Literal(true),
  ready: Schema.Boolean,
  users: Schema.Array(DevtoolsUserSchema),
  counts: DevtoolsCountsSchema,
})
