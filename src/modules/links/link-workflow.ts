import type { LinkRouteConfig } from './evaluate-link-route'
import type { LinkWorkflow } from './link-workflow.schema'

export function linkWorkflow(config: LinkRouteConfig): LinkWorkflow {
  const nodes: LinkWorkflow['nodes'][number][] = [{ id: 'entry', type: 'entry' }]
  const edges: LinkWorkflow['edges'][number][] = []
  let previous = 'entry'
  const condition = (
    id: string,
    type: LinkWorkflow['nodes'][number]['type'],
    branches: Array<[string, string, 'destination' | 'response', string]>,
  ) => {
    edges.push({ source: previous, port: 'next', target: id })
    nodes.push({ id, type })
    for (const [port, target, type, key] of branches) {
      nodes.push({ id: target, type, key })
      edges.push({ source: id, port, target })
    }
    previous = id
  }
  if (config.expiresAt !== null)
    condition('expiry', 'expiry', [['expired', 'expired', 'response', 'expired']])
  if (config.passwordProtected)
    condition('password', 'password', [['password', 'locked', 'response', 'password']])
  if (config.preview && !config.passwordProtected)
    condition('preview', 'preview', [['preview', 'social-preview', 'response', 'preview']])
  if (config.ios || config.android)
    condition('device', 'device', [
      ...(config.ios
        ? [['ios', 'ios', 'destination', 'ios'] as [string, string, 'destination', string]]
        : []),
      ...(config.android
        ? [['android', 'android', 'destination', 'android'] as [string, string, 'destination', string]]
        : []),
    ])
  if (Object.keys(config.geo).length)
    condition(
      'country',
      'country',
      Object.keys(config.geo).map((country) => [
        `geo:${country}`,
        `geo:${country}`,
        'destination',
        `geo:${country}`,
      ]),
    )
  nodes.push({ id: 'destination', type: 'destination', key: 'default' })
  edges.push({ source: previous, port: 'next', target: 'destination' })
  return { entry: 'entry', nodes, edges }
}
