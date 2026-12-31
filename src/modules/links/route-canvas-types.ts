import type { Edge, Node } from '@xyflow/react'
import type { ReactNode } from 'react'
import type { LinkNode } from './link-node'
import type { LinkDraft } from './link-draft'
import type { RouteShares } from './route-shares'
import type { useLinkNodePanels } from './use-link-node-panels'

export type RouteEditorNode = 'expiry' | 'password' | 'preview' | 'ios' | 'android' | 'geo' | 'destination'
export type RouteResponseSource = Extract<RouteEditorNode, 'expiry' | 'password' | 'preview'>
export type RouteRuleNode = Exclude<RouteEditorNode, 'destination'>
export type RouteRuleOption = { node: RouteRuleNode; label: string; group: 'Access' | 'Routing' }

// Only display-safe summaries belong in graph data. The draft, including a new password, stays with the editor.
export type RouteCanvasNodeData = {
  title: string
  detailTitle?: string
  summary: string
  siteHost?: string
  siteIconSrc?: string
  kind: 'entry' | 'condition' | 'destination' | 'notice'
  category: 'trigger' | 'condition' | 'destination' | 'access' | 'fallback'
  facts: readonly { label: string; value: string; description?: string }[]
  panelKey: string
  editorNode?: RouteEditorNode
  responseSource?: RouteResponseSource
  rule?: string
  incomplete?: boolean
  error?: string
  inactive?: boolean
  edited?: boolean
  terminal?: boolean
  share?: string
  shareWindow?: string
  traced?: boolean
  // The port the traced route leaves this node through.
  tracedPort?: string
  options?: RouteRuleOption[]
  domId?: string
  ports?: string[]
  connectable?: boolean
}

export type RouteCanvasEdgeData = {
  label: string
  description?: string
  traced?: boolean
  insertable?: boolean
  options?: RouteRuleOption[]
  onAddRule?: (node: RouteRuleNode) => void
}

export type RouteCanvasFlowNode = Node<RouteCanvasNodeData, 'route'>
export type RouteCanvasFlowEdge = Edge<RouteCanvasEdgeData, 'route'> & { data: RouteCanvasEdgeData }

export type RouteCanvasProps = {
  header: { label: string; status: string; actions?: ReactNode }
  draft: LinkDraft
  shortAddress?: string
  siteIconSource?: (hostname: string) => string | undefined
  added: readonly LinkNode[]
  onChange?: (edit: (draft: LinkDraft) => LinkDraft) => void
  panels: ReturnType<typeof useLinkNodePanels>
  edited?: string[]
  uploading?: boolean
  onUploadingChange?: (value: boolean) => void
  shares?: RouteShares
  disabled?: boolean
  layoutKey: string
  layoutRevision: number
  onAddRule: (node: LinkNode) => void
  onRemoveRule: (node: LinkNode, rule?: string) => void
  canUndo: boolean
  canRedo: boolean
  ruleHistory?: {
    undoId: number | null
    redoId: number | null
    boundary: number
    interrupt: () => void
  }
  onUndo: () => void
  onRedo: () => void
}
