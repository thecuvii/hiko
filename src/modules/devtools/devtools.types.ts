import type { DevtoolsCountsSchema, DevtoolsSessionSchema } from './devtools-api.schema'
import type { DevtoolsStatusSchema, DevtoolsUserSchema } from './devtools.schema'

export type DevtoolsUser = typeof DevtoolsUserSchema.Type
export type DevtoolsCounts = typeof DevtoolsCountsSchema.Type
export type DevtoolsStatus = typeof DevtoolsStatusSchema.Type
export type DevtoolsSession = typeof DevtoolsSessionSchema.Type

export type DevtoolsAction = { type: 'setup' } | { type: 'login'; userId: string }
