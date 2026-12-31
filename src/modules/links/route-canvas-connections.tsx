import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { Text } from '@/components/ui/text'
import { RouteInspectorSection } from '@/modules/links/blocks/route-inspector-section'
import type { RouteCanvasFlowEdge, RouteCanvasFlowNode } from './route-canvas-types'

export function RouteCanvasConnections({
  node,
  nodes,
  edges,
  disabled,
  problem,
  onConnect,
}: {
  node: RouteCanvasFlowNode
  nodes: RouteCanvasFlowNode[]
  edges: RouteCanvasFlowEdge[]
  disabled: boolean
  problem?: string
  onConnect: (source: string, port: string, target: string) => void
}) {
  const outgoing = edges.filter((edge) => edge.source === node.id)
  const targets = nodes
    .filter((target) => target.id !== 'entry' && target.id !== node.id && !target.data.inactive)
    .map((target) => ({ value: target.id, label: target.data.detailTitle ?? target.data.title }))
  return (
    <RouteInspectorSection
      title="Connections"
      description="Choose where each branch continues. Invalid routes cannot be saved or tested."
    >
      {problem && (
        <Text size="sm" role="alert">
          {problem}
        </Text>
      )}
      {outgoing.map((edge) => (
        <div key={edge.sourceHandle}>
          <Text size="sm">{edge.data.label || 'Continue'}</Text>
          <Select
            items={targets}
            value={edge.target}
            disabled={disabled}
            onValueChange={(target) => {
              if (target && edge.sourceHandle) onConnect(node.id, edge.sourceHandle, target)
            }}
          >
            <SelectTrigger aria-label={`${edge.data.label || 'Continue'} branch destination`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {targets.map((target) => (
                <SelectItem key={target.value} value={target.value}>
                  {target.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
      {!outgoing.length && <Text size="sm">This node ends the route.</Text>}
    </RouteInspectorSection>
  )
}
