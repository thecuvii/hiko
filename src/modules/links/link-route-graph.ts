import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'
import type {
  RouteCanvasFlowEdge,
  RouteCanvasFlowNode,
  RouteCanvasNodeData,
  RouteEditorNode,
  RouteResponseSource,
} from './route-canvas-types'
import type { RouteShares } from './route-shares'
import { routeRules } from './route-rules'
import { routeShare } from './route-share'
import { validDestination } from './valid-destination'
import { routeCanvasMetrics } from './route-canvas-metrics'
import { routeCanvasNodeInfo } from './route-canvas-node-info'
import { routeCountryLabel } from './route-country-label'
import { routeNodeStatus } from './route-node-status'
import { resolveLinkWorkflow } from './resolve-link-workflow'
import { routeCanvasConfig } from './route-canvas-config'
import { workflowProblem } from './workflow-problem'

const countries = new Intl.DisplayNames(['en'], { type: 'region' })
const step = routeCanvasMetrics.rowStep
const branchStep = routeCanvasMetrics.branchStep
const branchDescriptions: Record<string, string> = {
  ios: 'iOS visitors',
  android: 'Android visitors',
  expired: 'Link expired',
  locked: 'Password not verified',
  'social-preview': 'Social crawler',
}

function destinationInfo(value: string) {
  try {
    const url = new URL(value.trim())
    return {
      title: url.host,
      summary: `${url.pathname}${url.search}${url.hash}`,
      siteHost: validDestination(value.trim()) ? url.hostname : undefined,
    }
  } catch {
    return { title: 'Destination not set', summary: 'Set a valid destination URL' }
  }
}

// Configuration owns node content; the effective workflow owns connections.
export function linkRouteGraph(
  draft: LinkDraft,
  added: readonly LinkNode[],
  edited: string[],
  shares?: RouteShares,
  shortAddress?: string,
) {
  const nodes: RouteCanvasFlowNode[] = []
  const edges: RouteCanvasFlowEdge[] = []
  const present = new Set(routeRules(draft, added))
  const protectedLink = Boolean(draft.password) || (draft.passwordProtected && !draft.removePassword)
  const shareWindow = shares
    ? shares.hours % 24 === 0
      ? `${shares.hours / 24}d`
      : `${shares.hours}h`
    : undefined
  let previous = 'entry'
  let previousLabel = ''
  let row = 0
  const addNode = (
    id: string,
    data: Omit<RouteCanvasNodeData, 'category' | 'facts' | 'incomplete' | 'error'>,
    branch = false,
    offset = 0,
  ) => {
    const nodeData: RouteCanvasNodeData = {
      ...data,
      ...(data.editorNode && routeNodeStatus(draft, data.editorNode, data.rule)),
      ...routeCanvasNodeInfo(id, draft, present),
      shareWindow: data.share ? shareWindow : undefined,
    }
    nodes.push({
      id,
      type: 'route',
      position: {
        x: branch ? routeCanvasMetrics.branchX : routeCanvasMetrics.mainX,
        y: Math.round(routeCanvasMetrics.originY + row * step + offset),
      },
      data: nodeData,
      deletable: false,
      ariaLabel: [
        nodeData.detailTitle,
        nodeData.title,
        nodeData.summary,
        nodeData.error ? `Error. ${nodeData.error}` : nodeData.incomplete && 'Needs configuration',
        nodeData.edited && 'Unsaved',
        nodeData.inactive && 'Inactive',
      ]
        .filter(Boolean)
        .join('. '),
    })
  }
  const connect = (source: string, target: string, label: string, branch = false, insertable = false) => {
    const country = target.startsWith('geo:') ? target.slice(4) : undefined
    const description = country
      ? `Visitors from ${countries.of(country) ?? country} (${country})`
      : (branchDescriptions[target] ?? (label || 'Continue'))
    edges.push({
      id: `${source}->${target}`,
      source,
      target,
      type: 'route',
      sourceHandle: branch ? 'branch' : 'next',
      targetHandle: branch ? 'side' : 'previous',
      selectable: false,
      deletable: false,
      data: { label, description, insertable },
    })
  }
  const condition = (
    id: string,
    data: Omit<RouteCanvasNodeData, 'kind' | 'panelKey' | 'category' | 'facts' | 'incomplete' | 'error'>,
  ) => {
    row += 1
    addNode(id, { ...data, kind: 'condition', panelKey: id })
    connect(previous, id, previousLabel, false, true)
    previous = id
  }
  const terminal = (
    id: string,
    title: string,
    summary: string,
    source: RouteResponseSource,
    label: string,
  ) => {
    addNode(
      id,
      { title, summary, kind: 'notice', terminal: true, panelKey: id, responseSource: source },
      true,
    )
    connect(source, id, label, true)
  }
  const destination = (
    id: string,
    value: string,
    settings: {
      detailTitle: string
      editorNode: Extract<RouteEditorNode, 'destination' | 'ios' | 'android' | 'geo'>
      panelKey?: string
      rule?: string
    },
    branch = false,
    offset = 0,
  ) => {
    addNode(
      id,
      {
        ...destinationInfo(value),
        ...settings,
        kind: 'destination',
        panelKey: settings.panelKey ?? id,
        terminal: true,
        edited: edited.includes(id),
        share: routeShare(shares, id === 'destination' ? 'default' : id)?.label,
      },
      branch,
      offset,
    )
  }
  addNode('entry', {
    title: shortAddress?.trim() || (draft.slug.trim() ? `/${draft.slug}` : 'Short link'),
    summary: draft.title.trim() || 'Every visitor starts here',
    kind: 'entry',
    panelKey: 'entry',
  })

  // Cloudflare checks expiry, password, then crawler preview before selecting a destination.
  if (present.has('expiry')) {
    condition('expiry', {
      title: 'Expiry',
      summary: '',
      editorNode: 'expiry',
      edited: edited.includes('expiry'),
    })
    terminal('expired', 'Unavailable', 'Unavailable page or the domain fallback', 'expiry', 'Expired')
    previousLabel = 'Not expired'
  }
  if (present.has('password')) {
    condition('password', {
      title: 'Password',
      summary: '',
      editorNode: 'password',
      edited: edited.includes('password'),
    })
    terminal('locked', 'Password page', 'Visitors verify before continuing', 'password', 'Not verified')
    previousLabel = 'Verified'
  }
  if (present.has('preview') && protectedLink) {
    addNode(
      'preview',
      {
        title: 'Social preview',
        summary: 'Preview settings are kept while password protection is enabled',
        kind: 'condition',
        panelKey: 'preview',
        editorNode: 'preview',
        inactive: true,
        terminal: true,
        edited: edited.includes('preview'),
      },
      true,
      -row * step,
    )
  } else if (present.has('preview')) {
    condition('preview', {
      title: 'Social preview',
      summary: draft.preview?.title || 'Configure a preview card',
      editorNode: 'preview',
      edited: edited.includes('preview'),
    })
    terminal(
      'social-preview',
      'Preview card',
      draft.preview?.title.trim() || 'Configure public preview metadata',
      'preview',
      'Crawler',
    )
    previousLabel = 'Other traffic'
  }

  if (present.has('ios') || present.has('android')) {
    condition('device', { title: 'Device', summary: '' })
    const devices = (['ios', 'android'] as const).filter((node) => present.has(node))
    for (const [index, device] of devices.entries()) {
      const value = draft[device]
      destination(
        device,
        value,
        {
          detailTitle: device === 'ios' ? 'iOS destination' : 'Android destination',
          editorNode: device,
        },
        true,
        index * branchStep,
      )
      connect('device', device, device === 'ios' ? 'iOS' : 'Android', true)
    }
    row += Math.max(0, (devices.length * branchStep - step) / step)
    previousLabel = 'Otherwise'
  }
  if (draft.geo.length) {
    condition('country', {
      title: 'Country',
      summary: '',
    })
    for (const [index, rule] of draft.geo.entries()) {
      const id = `geo:${rule.country}`
      destination(
        id,
        rule.destination,
        {
          detailTitle: `${countries.of(rule.country) ?? rule.country} destination`,
          panelKey: `geo:${rule.id}`,
          editorNode: 'geo',
          rule: rule.id,
        },
        true,
        index * branchStep,
      )
      connect('country', id, routeCountryLabel(rule.country), true)
    }
    row += Math.max(0, (draft.geo.length * branchStep - step) / step)
    previousLabel = 'Otherwise'
  }
  row += 1
  destination('destination', draft.destination, {
    detailTitle: 'Default destination',
    editorNode: 'destination',
  })
  connect(previous, 'destination', previousLabel || 'All visitors', false, true)
  const workflow = resolveLinkWorkflow(routeCanvasConfig(draft), draft.workflow)
  const canonicalEdges = [...edges]
  edges.length = 0
  for (const connection of workflow.edges) {
    const target = nodes.find((node) => node.id === connection.target)
    const label = connection.port === 'next' ? 'Continue' : connection.port
    const original = canonicalEdges.find(
      (edge) =>
        edge.source === connection.source &&
        (connection.port === 'next'
          ? edge.sourceHandle === 'next'
          : edge.target ===
            (connection.port === 'password'
              ? 'locked'
              : connection.port === 'preview'
                ? 'social-preview'
                : connection.port)),
    )
    edges.push({
      id: `${connection.source}:${connection.port}->${connection.target}`,
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.port,
      targetHandle: target?.data.terminal && target.id !== 'destination' ? 'side' : 'previous',
      type: 'route',
      selectable: false,
      deletable: false,
      data: { label: original?.data.label ?? label, description: original?.data.description ?? label },
    })
  }
  for (const node of nodes) {
    node.data.ports = workflow.edges.filter((edge) => edge.source === node.id).map((edge) => edge.port)
  }
  // Arrange follows execution topology; saved/manual coordinates remain the layout owner's concern.
  if (!workflowProblem(workflow, routeCanvasConfig(draft))) {
    const depths = new Map<string, number>([[workflow.entry, 0]])
    const pending = new Set(workflow.nodes.map((node) => node.id))
    const originalY = new Map(nodes.map((node) => [node.id, node.position.y]))
    while (pending.size) {
      for (const id of pending) {
        const incoming = workflow.edges.filter((edge) => edge.target === id)
        if (incoming.some((edge) => pending.has(edge.source))) continue
        const depth = Math.max(
          0,
          ...incoming.map((edge) => {
            const branches = workflow.edges.filter(
              (candidate) => candidate.source === edge.source && candidate.port !== 'next',
            ).length
            return (
              depths.get(edge.source)! +
              (edge.port === 'next' ? Math.max(1, (branches * branchStep) / step) : 0)
            )
          }),
        )
        depths.set(id, depth)
        const node = nodes.find((node) => node.id === id)
        if (node) {
          const branch = incoming.find((edge) => edge.port !== 'next')
          const canonical = branch && canonicalEdges.find((edge) => edge.target === id)
          const offset = canonical ? originalY.get(id)! - originalY.get(canonical.source)! : 0
          node.position.y = Math.round(routeCanvasMetrics.originY + depth * step + offset)
        }
        pending.delete(id)
      }
    }
  }
  const titles = new Map(nodes.map((node) => [node.id, node.data.detailTitle ?? node.data.title]))
  for (const edge of edges) {
    edge.ariaLabel = `${titles.get(edge.source)} to ${titles.get(edge.target)}. ${edge.data?.description}`
  }
  for (const node of nodes) {
    if (node.id === 'entry') {
      const checks = nodes.filter((item) => item.data.kind === 'condition' && !item.data.inactive).length
      node.data.facts = [
        ...node.data.facts,
        { label: 'Route', value: `${checks} ${checks === 1 ? 'check' : 'checks'} before the default` },
      ]
    } else if (node.id === 'device' || node.id === 'country') {
      const next = edges.find((edge) => edge.source === node.id && edge.sourceHandle === 'next')
      node.data.facts = [
        ...node.data.facts,
        {
          label: 'Otherwise',
          value:
            next?.target === 'destination'
              ? 'Default destination'
              : ((next && titles.get(next.target)) ?? 'Default destination'),
        },
      ]
    }
  }
  return { nodes, edges, workflow }
}
