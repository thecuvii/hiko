import { Schema } from 'effect'
import type { LinkRouteConfig } from './evaluate-link-route'
import { LinkWorkflow } from './link-workflow.schema'
import { linkWorkflow } from './link-workflow'

export function workflowProblem(graph: LinkWorkflow, config: LinkRouteConfig): string | undefined {
  if (!Schema.is(LinkWorkflow)(graph)) return 'Invalid workflow structure.'
  if (graph.nodes.length > 512 || graph.edges.length > 1024) return 'Workflow is too large.'
  const canonical = linkWorkflow(config)
  const nodes = new Map(graph.nodes.map((node) => [node.id, node]))
  if (nodes.size !== graph.nodes.length) return 'Workflow node IDs must be unique.'
  if (graph.entry !== 'entry' || nodes.get(graph.entry)?.type !== 'entry')
    return 'Workflow must start at entry.'
  for (const node of graph.nodes) {
    const active = canonical.nodes.find((candidate) => candidate.id === node.id)
    if (!active || active.type !== node.type || active.key !== node.key)
      return `Inactive or invalid node: ${node.id}.`
    const ports = canonical.edges.filter((edge) => edge.source === node.id).map((edge) => edge.port)
    const outgoing = graph.edges.filter((edge) => edge.source === node.id)
    if (
      outgoing.length !== ports.length ||
      ports.some((port) => outgoing.filter((edge) => edge.port === port).length !== 1)
    )
      return `Invalid outcome ports at ${node.id}.`
  }
  if (canonical.nodes.some((node) => !nodes.has(node.id))) return 'Configured workflow nodes are missing.'
  if (graph.edges.some((edge) => !nodes.has(edge.source) || !nodes.has(edge.target)))
    return 'Workflow edge references a missing node.'
  const reached = new Set<string>()
  let visits = 0
  const visit = (id: string, ancestors: Set<string>, passed: Set<string>): string | undefined => {
    if (++visits > 8192) return 'Workflow has too many execution paths.'
    if (ancestors.has(id)) return 'Workflow contains a cycle.'
    reached.add(id)
    const node = nodes.get(id)!
    if (node.type === 'destination' || (node.type === 'response' && node.key === 'preview')) {
      if (config.expiresAt !== null && !passed.has('expiry'))
        return 'Expiry must guard every destination and preview.'
      if (config.passwordProtected && !passed.has('password'))
        return 'Password must guard every destination and preview.'
    }
    if (node.type === 'response') {
      const dependency = node.key === 'expired' ? 'expiry' : node.key === 'password' ? 'password' : 'preview'
      if (!passed.has(`${dependency}:${node.key}`)) return `Response ${id} reads an unavailable outcome.`
    }
    const nextAncestors = new Set(ancestors).add(id)
    for (const edge of graph.edges.filter((edge) => edge.source === id)) {
      const nextPassed = new Set(passed)
      if (edge.port === 'next') nextPassed.add(id)
      nextPassed.add(`${id}:${edge.port}`)
      const problem = visit(edge.target, nextAncestors, nextPassed)
      if (problem) return problem
    }
  }
  const problem = visit(graph.entry, new Set(), new Set())
  return problem ?? (reached.size !== nodes.size ? 'Workflow contains unreachable nodes.' : undefined)
}
