import { Effect, Layer, Schema } from 'effect'
import { Activity, Workflow, WorkflowEngine } from 'effect/workflow'
import type { LinkDestinationConfig } from './select-link-destination'
import type { LinkWorkflow } from './link-workflow.schema'
import { linkWorkflow } from './link-workflow'
import { workflowProblem } from './workflow-problem'

export type LinkRouteConfig = LinkDestinationConfig & {
  expiresAt: number | null
  passwordProtected: boolean
  preview: boolean
  archived?: boolean
}
export type LinkRouteVisitor = {
  os: string
  country: string
  traffic: 'human' | 'preview'
  now: number
  passwordVerified: boolean
}
export type LinkRouteEvaluation = {
  outcome: 'expired' | 'archived' | 'password' | 'preview' | 'ios' | 'android' | `geo:${string}` | 'default'
  destination: string | null
  path: string[]
  reason: string
}

const Evaluation = Schema.Struct({
  outcome: Schema.Union([
    Schema.Literals(['expired', 'archived', 'password', 'preview', 'ios', 'android', 'default']),
    Schema.TemplateLiteral(['geo:', Schema.String]),
  ]),
  destination: Schema.NullOr(Schema.String),
  path: Schema.Array(Schema.String),
  reason: Schema.String,
})
const Step = Schema.Struct({ port: Schema.String, result: Schema.NullOr(Evaluation) })
type Step = typeof Step.Type
type Context = {
  readonly config: Readonly<LinkRouteConfig>
  readonly visitor: Readonly<LinkRouteVisitor>
  readonly path: ReadonlyArray<string>
  readonly outputs: Readonly<Record<string, Step>>
  readonly verifyPassword: Effect.Effect<boolean, Error>
}
type Handler = (node: LinkWorkflow['nodes'][number], context: Context) => Effect.Effect<Step, Error>
const branch = (port: string): Step => ({ port, result: null })
const handlers: Record<LinkWorkflow['nodes'][number]['type'], Handler> = {
  entry: () => Effect.succeed(branch('next')),
  expiry: (_, { config, visitor }) =>
    Effect.succeed(branch(config.expiresAt !== null && config.expiresAt <= visitor.now ? 'expired' : 'next')),
  password: (_, { verifyPassword }) =>
    verifyPassword.pipe(Effect.map((verified) => branch(verified ? 'next' : 'password'))),
  preview: (_, { visitor }) => Effect.succeed(branch(visitor.traffic === 'preview' ? 'preview' : 'next')),
  device: (_, { config, visitor }) =>
    Effect.succeed(
      branch(
        visitor.os === 'iOS' && config.ios
          ? 'ios'
          : visitor.os === 'Android' && config.android
            ? 'android'
            : 'next',
      ),
    ),
  country: (_, { config, visitor }) =>
    Effect.succeed(branch(Object.hasOwn(config.geo, visitor.country) ? `geo:${visitor.country}` : 'next')),
  destination: (node, { config, path }) =>
    Effect.sync(() => {
      const key = node.key!
      const destination =
        key === 'default'
          ? config.destination
          : key === 'ios'
            ? config.ios
            : key === 'android'
              ? config.android
              : config.geo[key.slice(4)]
      const reason =
        key === 'default'
          ? 'The workflow selected the default destination.'
          : key.startsWith('geo:')
            ? `The workflow selected the ${key.slice(4)} country destination.`
            : `The workflow selected the ${key === 'ios' ? 'iOS' : 'Android'} destination.`
      return {
        port: '',
        result: { outcome: key as LinkRouteEvaluation['outcome'], destination, path: [...path], reason },
      }
    }),
  response: (node, { outputs, path }) =>
    Effect.gen(function* () {
      const key = node.key as 'expired' | 'password' | 'preview'
      const dependency = key === 'expired' ? 'expiry' : key
      if (outputs[dependency]?.port !== key)
        return yield* Effect.fail(new Error(`Unavailable workflow output: ${dependency}.`))
      const reasons = {
        expired: 'This link has expired.',
        password: 'A verified password is required.',
        preview: 'Social apps receive the custom preview.',
      }
      return { port: '', result: { outcome: key, destination: null, path: [...path], reason: reasons[key] } }
    }),
}

export const evaluateLinkRoute = Effect.fn('evaluateLinkRoute')(function* (
  config: LinkRouteConfig,
  visitor: LinkRouteVisitor,
  workflow?: LinkWorkflow | null,
  verifyPassword: Effect.Effect<boolean, Error> = Effect.succeed(visitor.passwordVerified),
): Effect.fn.Return<LinkRouteEvaluation, Error> {
  if (config.archived)
    return { outcome: 'archived', destination: null, path: ['entry'], reason: 'This link is archived.' }
  const graph = workflow ?? linkWorkflow(config)
  const problem = workflowProblem(graph, config)
  if (problem) return yield* Effect.fail(new Error(problem))
  const definition = Workflow.make('LinkRoute', {
    payload: {},
    idempotencyKey: () => 'request',
    success: Evaluation,
    error: Schema.ErrorInstance(),
  })
  const registration = definition.toLayer(() =>
    Effect.gen(function* () {
      const outputs: Record<string, Step> = Object.create(null)
      const path: string[] = []
      let id = graph.entry
      for (let count = 0; count < graph.nodes.length; count++) {
        const node = graph.nodes.find((node) => node.id === id)!
        path.push(id)
        const context: Context = Object.freeze({
          config: Object.freeze({ ...config, geo: Object.freeze({ ...config.geo }) }),
          visitor: Object.freeze({ ...visitor }),
          path: Object.freeze([...path]),
          outputs: Object.freeze({ ...outputs }),
          verifyPassword,
        })
        const step = yield* Activity.make({
          name: id,
          success: Step,
          error: Schema.ErrorInstance(),
          execute: handlers[node.type](node, context),
        })
        outputs[id] = Object.freeze(step)
        if (step.result) return step.result
        const edge = graph.edges.find((edge) => edge.source === id && edge.port === step.port)
        if (!edge) return yield* Effect.fail(new Error(`Missing workflow outcome at ${id}.`))
        id = edge.target
      }
      return yield* Effect.fail(new Error('Workflow step limit exceeded.'))
    }),
  )
  const layer = registration.pipe(Layer.provideMerge(WorkflowEngine.layerMemory))
  const result = yield* definition.execute({}).pipe(
    Effect.provide(layer),
    Effect.timeout('5 seconds'),
    Effect.mapError((error) => (error instanceof Error ? error : new Error('Workflow failed.'))),
  )
  return { ...result, path: [...result.path] }
})
