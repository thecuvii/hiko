import { Schema } from 'effect'

export const LinkWorkflow = Schema.Struct({
  entry: Schema.String,
  nodes: Schema.Array(
    Schema.Struct({
      id: Schema.String,
      type: Schema.Literals([
        'entry',
        'expiry',
        'password',
        'preview',
        'device',
        'country',
        'destination',
        'response',
      ]),
      key: Schema.optional(Schema.String),
    }),
  ),
  edges: Schema.Array(Schema.Struct({ source: Schema.String, port: Schema.String, target: Schema.String })),
})
export type LinkWorkflow = typeof LinkWorkflow.Type
