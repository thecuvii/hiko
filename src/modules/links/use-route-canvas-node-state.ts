import { useState } from 'react'
import { applyNodeChanges, type NodeChange } from '@xyflow/react'
import type { RouteCanvasFlowNode } from './route-canvas-types'

// React Flow measurements and drag flags stay in memory, separate from saved coordinates.
export function useRouteCanvasNodeState(graphNodes: RouteCanvasFlowNode[]) {
  const [state, setState] = useState(() => ({ graph: graphNodes, nodes: graphNodes }))

  if (state.graph !== graphNodes) {
    const previous = new Map(state.nodes.map((node) => [node.id, node]))
    setState({
      graph: graphNodes,
      nodes: graphNodes.map((node) => ({
        ...node,
        measured: previous.get(node.id)?.measured ?? node.measured,
        dragging: previous.get(node.id)?.dragging ?? node.dragging,
      })),
    })
  }

  return {
    nodes: state.nodes,
    onNodesChange: (changes: NodeChange<RouteCanvasFlowNode>[]) => {
      setState((current) => ({
        ...current,
        nodes: applyNodeChanges(changes, current.nodes),
      }))
    },
  }
}
