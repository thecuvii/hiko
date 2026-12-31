import { Effect, Layer } from 'effect'
import type { Database } from '@/server/db.server'
import { devtoolsEnabled } from '@/modules/devtools/devtools-enabled'
import { Analytics } from './analytics.service.server'
import { analyticsEngineLayer } from './analytics-engine.server'
import { exampleClicks } from './example-clicks'
import { readExampleTraffic } from './read-example-traffic.server'
import { syntheticAnalytics } from './synthetic-analytics.server'

const demoOrganization = 'demo-northstar'

// Example links answer with invented visits on their own reports, and across the workspace only until it has
// a domain of its own, so sample and real numbers never mix. The dedicated local demo organization is
// invented entirely, and only where Devtools are enabled.
export function analyticsLayer(env: Cloudflare.Env, db: Database) {
  const examples = Layer.effect(
    Analytics,
    Effect.map(Analytics, (original) =>
      syntheticAnalytics(original, (org, scope) =>
        Effect.map(readExampleTraffic(db, org), ({ links, ownDomain }) => {
          const shown =
            scope.linkId !== undefined
              ? links.some((link) => link.id === scope.linkId)
              : scope.domainId !== undefined
                ? links.some((link) => link.domainId === scope.domainId)
                : links.length > 0 && !ownDomain
          return shown ? exampleClicks(links, Date.now()) : null
        }),
      ),
    ),
  ).pipe(Layer.provide(analyticsEngineLayer(env)))
  if (!devtoolsEnabled(env)) return examples
  return Layer.effect(
    Analytics,
    Effect.map(Analytics, (original) =>
      syntheticAnalytics(original, (org) =>
        org === demoOrganization
          ? Effect.promise(() =>
              import('./local-demo-events').then((module) => module.localDemoEvents(Date.now())),
            )
          : Effect.succeed(null),
      ),
    ),
  ).pipe(Layer.provide(examples))
}
