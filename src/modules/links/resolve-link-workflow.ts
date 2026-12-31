import { Schema } from 'effect'
import type { LinkRouteConfig } from './evaluate-link-route'
import { LinkWorkflow } from './link-workflow.schema'
import { linkWorkflow } from './link-workflow'
import { workflowProblem } from './workflow-problem'

// Reconcile field edits only. Validation of submitted topology belongs to workflowProblem.
export function resolveLinkWorkflow(
  config: LinkRouteConfig,
  stored: LinkWorkflow | null | undefined,
): LinkWorkflow {
  const canonical = linkWorkflow(config)
  if (stored == null) return canonical
  if (!Schema.is(LinkWorkflow)(stored)) return stored
  const has = (id: string) => stored.nodes.some((node) => node.id === id)
  const previousConfig: LinkRouteConfig = {
    ...config,
    expiresAt: has('expiry') ? 0 : null,
    passwordProtected: has('password'),
    preview: has('preview'),
    ios: has('ios') ? 'configured' : null,
    android: has('android') ? 'configured' : null,
    geo: Object.fromEntries(
      stored.nodes
        .filter((node) => node.type === 'destination' && node.key?.startsWith('geo:'))
        .map((node) => [node.key!.slice(4), 'configured']),
    ),
  }
  // Never turn an invalid submitted graph into a valid graph as a side effect of reconciliation.
  if (workflowProblem(stored, previousConfig)) return stored
  const active = new Set(canonical.nodes.map((node) => node.id))
  const old = new Map(stored.nodes.map((node) => [node.id, node]))
  const bypass = (id: string, seen = new Set<string>()): string => {
    if (active.has(id) || seen.has(id)) return id
    seen.add(id)
    const next = stored.edges.filter((edge) => edge.source === id && edge.port === 'next')
    return next.length === 1 ? bypass(next[0].target, seen) : id
  }
  const edges = stored.edges
    .filter(
      (edge) =>
        active.has(edge.source) &&
        canonical.edges.some((candidate) => candidate.source === edge.source && candidate.port === edge.port),
    )
    .map((edge) => ({ ...edge, target: bypass(edge.target) }))
  for (const node of canonical.nodes.filter((node) => !old.has(node.id))) {
    const incoming = canonical.edges.find((edge) => edge.target === node.id)!
    const existing = edges.find((edge) => edge.source === incoming.source && edge.port === incoming.port)
    if (existing && incoming.port === 'next') {
      const outgoing = canonical.edges.find((edge) => edge.source === node.id && edge.port === 'next')
      if (outgoing) edges.push({ ...outgoing, target: existing.target })
      existing.target = node.id
    } else if (!existing) edges.push({ ...incoming })
    for (const edge of canonical.edges.filter((edge) => edge.source === node.id)) {
      if (!edges.some((existing) => existing.source === edge.source && existing.port === edge.port))
        edges.push({ ...edge })
    }
  }
  return {
    entry: stored.entry,
    nodes: [
      ...stored.nodes.filter((node) => active.has(node.id)),
      ...canonical.nodes.filter((node) => !old.has(node.id)),
    ],
    edges,
  }
}
