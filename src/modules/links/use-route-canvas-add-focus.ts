import { useEffect, useEffectEvent, useRef, type RefObject } from 'react'
import type { ReactFlowInstance } from '@xyflow/react'
import type {
  RouteCanvasFlowEdge,
  RouteCanvasFlowNode,
  RouteCanvasProps,
  RouteRuleNode,
} from './route-canvas-types'
import { routeCanvasMetrics } from './route-canvas-metrics'

type AddRequest = { kind: RouteRuleNode; previousPanels: Set<string> }

const addedNode = (nodes: RouteCanvasFlowNode[], open: string | null, request: AddRequest) =>
  nodes.find(
    (node) =>
      node.data.editorNode === request.kind &&
      !request.previousPanels.has(node.data.panelKey) &&
      node.data.panelKey === open,
  )

function focusConfiguration(panel: HTMLElement) {
  const visibleControl = (selector: string) =>
    Array.from(panel.querySelectorAll<HTMLElement>(selector)).find(
      (control) => control.getClientRects().length,
    )
  // Prefer configuration fields over the protocol menu and other supporting actions.
  const field = visibleControl(
    'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled), [role="combobox"]:not(:disabled):not([aria-disabled="true"]), [role="checkbox"]:not(:disabled):not([aria-disabled="true"])',
  )
  const target = field ?? visibleControl('button:not(:disabled)') ?? panel
  target.focus({ preventScroll: true })
}

// Adding a rule is the only action that reveals its new card and transfers focus into configuration.
export function useRouteCanvasAddFocus({
  nodes,
  flow,
  canvasRef,
  panels,
}: {
  nodes: RouteCanvasFlowNode[]
  flow: RefObject<ReactFlowInstance<RouteCanvasFlowNode, RouteCanvasFlowEdge> | null>
  canvasRef: RefObject<HTMLDivElement | null>
  panels: RouteCanvasProps['panels']
}) {
  const pending = useRef<AddRequest | null>(null)
  const reveal = useEffectEvent((request: AddRequest) => {
    if (pending.current !== request) return
    const node = addedNode(nodes, panels.open, request)
    const panel = node ? document.getElementById(panels.panelId(node.data.panelKey)) : null
    if (!node || !panel) {
      pending.current = null
      return
    }
    const pane = canvasRef.current
    // Narrow layouts replace the canvas with the inspector; keep their hidden viewport unchanged.
    if (pane?.clientWidth && pane.clientHeight) {
      const instance = flow.current
      const measured = instance?.getInternalNode(node.id)
      if (!instance || !measured?.measured.width || !measured.measured.height) return
      const { zoom } = instance.getViewport()
      const { x, y } = measured.internals.positionAbsolute
      void instance.setViewport(
        {
          x: pane.clientWidth / 2 - (x + measured.measured.width / 2) * zoom,
          y:
            Math.max(0, pane.clientHeight - routeCanvasMetrics.dockInset) / 2 -
            (y + measured.measured.height / 2) * zoom,
          zoom,
        },
        { duration: 0 },
      )
    }
    pending.current = null
    focusConfiguration(panel)
  })

  useEffect(() => {
    const request = pending.current
    if (!request) return
    const node = addedNode(nodes, panels.open, request)
    if (!node) {
      pending.current = null
      return
    }
    const pane = canvasRef.current
    // React Flow reports the new card's dimensions through onNodesChange; wait for that commit.
    if (pane?.clientWidth && pane.clientHeight && (!node.measured?.width || !node.measured.height)) return
    const frame = requestAnimationFrame(() => reveal(request))
    return () => cancelAnimationFrame(frame)
  }, [nodes, panels.open, canvasRef])

  return {
    request: (kind: RouteRuleNode) => {
      pending.current = { kind, previousPanels: new Set(nodes.map((node) => node.data.panelKey)) }
    },
    cancel: () => {
      pending.current = null
    },
  }
}
