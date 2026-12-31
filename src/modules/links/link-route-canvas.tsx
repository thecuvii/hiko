import { useEffect, useEffectEvent, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Panel, ReactFlow, type NodeChange, type ReactFlowInstance } from '@xyflow/react'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { Effect } from 'effect'
import { workflowProblem } from './workflow-problem'
import { routeCanvasConfig } from './route-canvas-config'
import { RouteCanvasConnections } from './route-canvas-connections'
import type { LinkRouteEvaluation } from './evaluate-link-route'
import { evaluateLinkRoute, type LinkRouteVisitor } from './evaluate-link-route'
import { linkRouteGraph } from './link-route-graph'
import { routeRules } from './route-rules'
import { draftProblem } from './draft-problem'
import type {
  RouteCanvasFlowEdge,
  RouteCanvasFlowNode,
  RouteCanvasProps,
  RouteRuleOption,
} from './route-canvas-types'
import { useRouteCanvasLayout } from './use-route-canvas-layout'
import { useRouteCanvasNodeState } from './use-route-canvas-node-state'
import { useRouteCanvasAddFocus } from './use-route-canvas-add-focus'
import { routeCanvasRuleOptions } from './route-canvas-rule-options'
import { routeCanvasMetrics } from './route-canvas-metrics'
import { RouteCanvasEdge } from '@/modules/links/blocks/route-canvas-edge'
import { RouteCanvasInspector } from '@/modules/links/blocks/route-canvas-inspector'
import { RouteCanvasNode } from '@/modules/links/blocks/route-canvas-node'
import { routeCanvasNodeFocus } from '@/modules/links/blocks/route-canvas-node-focus'
import { RouteCanvasTest } from '@/modules/links/blocks/route-canvas-test'
import { RouteCanvasToolbar } from '@/modules/links/blocks/route-canvas-toolbar'
import { RouteCanvasSurface } from '@/modules/links/blocks/route-canvas-surface'
import { RouteCanvasBackground } from '@/modules/links/blocks/route-canvas-background'
import { LinkRouteWorkspaceHeader } from '@/modules/links/blocks/link-route-workspace-header'

const nodeTypes = { route: RouteCanvasNode }
const edgeTypes = { route: RouteCanvasEdge }
const emptyEdited: string[] = []
const ruleOptions: RouteRuleOption[] = [
  { node: 'expiry', label: 'Expiry', group: 'Access' },
  { node: 'password', label: 'Password', group: 'Access' },
  { node: 'preview', label: 'Social preview', group: 'Access' },
  { node: 'ios', label: 'iOS destination', group: 'Routing' },
  { node: 'android', label: 'Android destination', group: 'Routing' },
  { node: 'geo', label: 'Country', group: 'Routing' },
]
const isControl = (target: EventTarget | null) =>
  target instanceof Element &&
  Boolean(
    target.closest(
      'input, textarea, select, button, [contenteditable="true"], [role="combobox"], [role="menu"], [role="listbox"], [data-route-workspace-review], [data-route-viewport-controls], [data-route-edge-badge]',
    ),
  )

export function LinkRouteCanvas({
  header,
  draft,
  added,
  onChange,
  panels,
  edited = emptyEdited,
  uploading = false,
  onUploadingChange = () => undefined,
  shares,
  shortAddress,
  siteIconSource,
  disabled = false,
  layoutKey,
  layoutRevision,
  onAddRule: addRuleToDraft,
  onRemoveRule,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  ruleHistory,
}: RouteCanvasProps) {
  const controlsDisabled = disabled || uploading
  const graph = useMemo(
    () => linkRouteGraph(draft, added, edited, shares, shortAddress),
    [draft, added, edited, shares, shortAddress],
  )
  const graphIndex = useMemo(
    () => ({
      nodeById: new Map(graph.nodes.map((node) => [node.id, node])),
      nodeByPanel: new Map(graph.nodes.map((node) => [node.data.panelKey, node])),
      nextBySource: new Map(
        graph.edges.filter((edge) => edge.sourceHandle === 'next').map((edge) => [edge.source, edge.target]),
      ),
    }),
    [graph],
  )
  const runtime = useRouteCanvasNodeState(graph.nodes)
  const layout = useRouteCanvasLayout(
    layoutKey,
    graph.nodes,
    layoutRevision,
    ruleHistory?.boundary,
    ruleHistory?.interrupt,
  )
  const [testing, setTesting] = useState(false)
  const editorRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const testRef = useRef<HTMLButtonElement>(null)
  const closeTest = () => {
    // On narrow screens the dock is hidden behind the tester; keep focus in the workspace.
    const trigger = testRef.current
    const target = trigger?.getClientRects().length
      ? trigger
      : editorRef.current?.closest<HTMLElement>('[role="dialog"]')
    target?.focus()
    setTesting(false)
  }
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [zoom, setZoom] = useState(layout.viewport?.zoom ?? 1)
  const [visitor, setVisitor] = useState<LinkRouteVisitor>(() => ({
    os: 'Other',
    country: 'US',
    traffic: 'human',
    now: Date.now(),
    passwordVerified: false,
  }))
  const flow = useRef<ReactFlowInstance<RouteCanvasFlowNode, RouteCanvasFlowEdge> | null>(null)
  const addFocus = useRouteCanvasAddFocus({ nodes: runtime.nodes, flow, canvasRef, panels })
  const onAddRule = (node: RouteRuleOption['node']) => {
    if (controlsDisabled) return
    setTesting(false)
    layout.clearRedo()
    addFocus.request(node)
    addRuleToDraft(node)
  }
  const present = new Set(routeRules(draft, added))
  const options = onChange
    ? ruleOptions.filter((option) =>
        option.node === 'geo' ? draft.geo.length < 50 : !present.has(option.node),
      )
    : []
  const protectedLink = Boolean(draft.password) || (draft.passwordProtected && !draft.removePassword)
  const contextualOptions = protectedLink ? options.filter((option) => option.node !== 'preview') : options
  const matchedSelection = panels.open ? graphIndex.nodeByPanel.get(panels.open) : undefined
  // Saving can normalize country-row UUIDs; retain their semantic graph selection across that boundary.
  if (matchedSelection && selectedId !== matchedSelection.id) setSelectedId(matchedSelection.id)
  const selected = panels.open ? (matchedSelection ?? graphIndex.nodeById.get(selectedId ?? '')) : undefined
  const topologyProblem = workflowProblem(graph.workflow, routeCanvasConfig(draft))
  const problem = draftProblem(draft, added)
  const trialProblem = problem
    ? `Complete ${problem} before testing.`
    : topologyProblem
      ? topologyProblem
      : !Number.isFinite(visitor.now)
        ? 'Choose a valid visit time.'
        : visitor.country.length !== 2
          ? 'Enter a two-letter country code.'
          : undefined
  const [simulation, setSimulation] = useState<{
    graph: typeof graph
    visitor: LinkRouteVisitor
    evaluation?: LinkRouteEvaluation
    error?: string
  } | null>(null)
  useEffect(() => {
    if (!testing || trialProblem) return
    const controller = new AbortController()
    void Effect.runPromise(evaluateLinkRoute(routeCanvasConfig(draft), visitor, graph.workflow), {
      signal: controller.signal,
    }).then(
      (evaluation) => {
        if (!controller.signal.aborted) setSimulation({ graph, visitor, evaluation })
      },
      () => {
        if (!controller.signal.aborted)
          setSimulation({
            graph,
            visitor,
            error: 'Route evaluation failed. Check the connections and try again.',
          })
      },
    )
    return () => controller.abort()
  }, [testing, trialProblem, draft, visitor, graph])
  const currentSimulation =
    testing && !trialProblem && simulation?.graph === graph && simulation.visitor === visitor
      ? simulation
      : null
  const evaluation = currentSimulation?.evaluation ?? null
  const path = evaluation?.path ?? []
  const traced = new Set(path)
  const tracedSteps = path.slice(1).map((target, index) => {
    const source = path[index]
    const port =
      source === 'expiry' && draft.expiresAt !== null && draft.expiresAt <= visitor.now
        ? 'expired'
        : source === 'password' && !visitor.passwordVerified
          ? 'password'
          : source === 'preview' && visitor.traffic === 'preview'
            ? 'preview'
            : source === 'device' && visitor.os === 'iOS' && draft.ios.trim()
              ? 'ios'
              : source === 'device' && visitor.os === 'Android' && draft.android.trim()
                ? 'android'
                : source === 'country' && draft.geo.some((rule) => rule.country === visitor.country)
                  ? `geo:${visitor.country}`
                  : 'next'
    return { source, port, target }
  })
  const tracedEdges = new Set(tracedSteps.map(({ source, port, target }) => `${source}:${port}->${target}`))
  const tracedPorts = new Map(tracedSteps.map(({ source, port }) => [source, port]))
  const connect = (source: string, port: string, target: string) => {
    if (!onChange || controlsDisabled) return
    setTesting(false)
    layout.clearRedo()
    const workflow = {
      ...graph.workflow,
      edges: graph.workflow.edges.map((edge) =>
        edge.source === source && edge.port === port ? { ...edge, target } : edge,
      ),
    }
    onChange((current) => ({ ...current, workflow }))
  }
  const select = (id: string, focus = false) => {
    const node = graphIndex.nodeById.get(id)
    if (!node) return
    setTesting(false)
    setSelectedId(id)
    panels.select(node.data.panelKey, focus)
  }
  const remove = (node: RouteCanvasFlowNode) => {
    const kind = node.data.editorNode
    if (!onChange || controlsDisabled || !kind || kind === 'destination') return
    layout.clearRedo()
    onRemoveRule(kind, node.data.rule)
    setSelectedId('destination')
    panels.select('destination', true)
  }
  const nodes = runtime.nodes.map((node) => {
    const next = graphIndex.nextBySource.get(node.id)
    const nodeOptions =
      controlsDisabled || node.data.terminal
        ? []
        : routeCanvasRuleOptions(contextualOptions, node.id, node.id === 'device' ? undefined : next)
    return {
      ...node,
      className: [node.className, routeCanvasNodeFocus].filter(Boolean).join(' '),
      position: layout.positions[node.id] ?? node.position,
      selected: selected?.id === node.id,
      data: {
        ...node.data,
        connectable: Boolean(onChange) && !controlsDisabled,
        siteIconSrc: node.data.siteHost ? siteIconSource?.(node.data.siteHost) : undefined,
        traced: traced.has(node.id),
        tracedPort: tracedPorts.get(node.id),
        options: nodeOptions,
        domId: panels.nodeId(selected?.id === node.id && panels.open ? panels.open : node.data.panelKey),
      },
    }
  })
  const edges = graph.edges.map((edge) => ({
    ...edge,
    reconnectable: onChange && !controlsDisabled ? ('target' as const) : false,
    data: {
      ...edge.data,
      traced: tracedEdges.has(edge.id),
      options: controlsDisabled ? [] : options,
      onAddRule,
    },
  }))
  const selectedNode = selected ? nodes.find((node) => node.id === selected.id) : undefined
  const ruleUndoId = ruleHistory?.undoId ?? (canUndo ? -1 : null)
  const ruleRedoId = ruleHistory?.redoId ?? (canRedo ? -1 : null)
  const canUndoAny = layout.undoId !== null || ruleUndoId !== null
  const canRedoAny = layout.redoId !== null || ruleRedoId !== null
  const undo = () => {
    if (controlsDisabled || !canUndoAny) return
    addFocus.cancel()
    setTesting(false)
    if (layout.undoId !== null && (ruleUndoId === null || layout.undoId > ruleUndoId)) layout.undoLayout()
    else onUndo()
  }
  const redo = () => {
    if (controlsDisabled || !canRedoAny) return
    addFocus.cancel()
    setTesting(false)
    if (layout.redoId !== null && (ruleRedoId === null || layout.redoId < ruleRedoId)) layout.redoLayout()
    else onRedo()
  }
  const handleNodesChange = (changes: NodeChange<RouteCanvasFlowNode>[]) => {
    runtime.onNodesChange(changes)
    layout.onNodesChange(changes)
    const picked = changes.find((change) => change.type === 'select' && change.selected)
    if (picked?.type === 'select') select(picked.id)
  }
  const handleHistoryKey = (event: KeyboardEvent<HTMLDivElement> | globalThis.KeyboardEvent) => {
    const composing = 'nativeEvent' in event ? event.nativeEvent.isComposing : event.isComposing
    if (event.defaultPrevented || composing) return
    const key = event.key.toLowerCase()
    if (
      (event.metaKey || event.ctrlKey) &&
      !event.altKey &&
      (key === 'z' || key === 'y') &&
      !controlsDisabled
    ) {
      if (
        event.target instanceof Element &&
        (event.target.closest('input[type="password"]') ||
          (testing && event.target.closest('input, textarea, select, [contenteditable="true"]')))
      )
        return
      const replayRedo = key === 'y' || event.shiftKey
      if (replayRedo ? !canRedoAny : !canUndoAny) return
      event.preventDefault()
      event.stopPropagation()
      if (replayRedo) redo()
      else undo()
    }
  }
  const outsideHistoryKey = useEffectEvent((event: globalThis.KeyboardEvent) => {
    const surface = editorRef.current
    const dialog = surface?.closest('[role="dialog"]')
    const target = event.target instanceof Element ? event.target : null
    // The workspace close control shares this history; unrelated dialogs do not.
    if (!dialog || !target || target.closest('[role="dialog"]') !== dialog || surface?.contains(target))
      return
    handleHistoryKey(event)
  })
  useEffect(() => {
    document.addEventListener('keydown', outsideHistoryKey, true)
    return () => document.removeEventListener('keydown', outsideHistoryKey, true)
  }, [])
  const handleKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.nativeEvent.isComposing || isControl(event.target)) return
    if (event.key === 'Delete' || event.key === 'Backspace') {
      if (selected && onChange && !controlsDisabled) {
        event.preventDefault()
        remove(selected)
      }
    } else if (event.key === 'Enter' && selected) {
      event.preventDefault()
      select(selected.id, true)
    } else if (event.key === 'Escape' && testing) {
      event.preventDefault()
      event.stopPropagation()
      closeTest()
    }
  }
  const fit = () => {
    // Keep fitted nodes clear of the floating dock.
    void flow.current?.fitView({
      padding: { x: 0.15, top: 0.15, bottom: `${routeCanvasMetrics.dockInset}px` },
      maxZoom: 1,
      duration: 0,
    })
  }
  return (
    <RouteCanvasSurface
      editorRef={editorRef}
      canvasRef={canvasRef}
      onHistoryKeyDown={handleHistoryKey}
      onKeyDown={handleKeys}
      toolbar={
        <LinkRouteWorkspaceHeader label={header.label} status={header.status} actions={header.actions} />
      }
      canvas={
        <ReactFlow<RouteCanvasFlowNode, RouteCanvasFlowEdge>
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={handleNodesChange}
          onInit={(instance) => {
            flow.current = instance
          }}
          defaultViewport={layout.viewport ?? { x: 32, y: 24, zoom: 1 }}
          minZoom={0.2}
          maxZoom={2}
          onMoveEnd={(_, viewport) => {
            layout.onMoveEnd(viewport)
            setZoom(viewport.zoom)
          }}
          onNodeClick={(_, node) => select(node.id, true)}
          onNodeDragStart={() => {
            addFocus.cancel()
            layout.beginDrag()
          }}
          onNodeDragStop={layout.endDrag}
          onPaneClick={() => {
            addFocus.cancel()
            setSelectedId(null)
            panels.clear()
          }}
          nodesConnectable={Boolean(onChange) && !controlsDisabled}
          connectOnClick
          edgesReconnectable={Boolean(onChange) && !controlsDisabled}
          onConnect={(connection) => {
            if (connection.sourceHandle)
              connect(connection.source, connection.sourceHandle, connection.target)
          }}
          onReconnect={(edge, connection) => {
            if (edge.sourceHandle) connect(edge.source, edge.sourceHandle, connection.target)
          }}
          deleteKeyCode={null}
          multiSelectionKeyCode={null}
          panOnScroll
          zoomOnScroll={false}
          zoomActivationKeyCode={['Meta', 'Control']}
          selectionOnDrag={false}
          selectNodesOnDrag={false}
          panActivationKeyCode="Space"
          nodesDraggable={!disabled}
          edgesFocusable={false}
          aria-label="Link routing canvas"
        >
          <RouteCanvasBackground />
          <Panel position="bottom-center">
            <RouteCanvasToolbar
              options={options}
              onAddRule={onAddRule}
              editable={Boolean(onChange)}
              disabled={controlsDisabled}
              canUndo={canUndoAny}
              canRedo={canRedoAny}
              onUndo={undo}
              onRedo={redo}
              testing={testing}
              testRef={testRef}
              onTest={() => {
                addFocus.cancel()
                // Retain selection without replaying inspector autofocus when Test closes.
                if (panels.open) panels.select(panels.open, false)
                setTesting((current) => !current)
              }}
              viewport={{
                zoom,
                onZoomOut: () => {
                  void flow.current?.zoomOut({ duration: 0 })
                },
                onResetZoom: () => {
                  void flow.current?.zoomTo(1, { duration: 0 })
                },
                onZoomIn: () => {
                  void flow.current?.zoomIn({ duration: 0 })
                },
                onFit: fit,
                onArrange: () => {
                  if (controlsDisabled) return
                  layout.arrange()
                  requestAnimationFrame(fit)
                },
                disabled: controlsDisabled,
              }}
            />
          </Panel>
        </ReactFlow>
      }
      sidebar={
        testing ? (
          <RouteCanvasTest
            visitor={visitor}
            onChange={(patch) => setVisitor((current) => ({ ...current, ...patch }))}
            evaluation={evaluation}
            problem={trialProblem ?? currentSimulation?.error}
            onClose={closeTest}
          />
        ) : selectedNode ? (
          <RouteCanvasInspector
            node={selectedNode}
            draft={draft}
            added={added}
            onChange={
              onChange
                ? (edit) => {
                    layout.clearRedo()
                    onChange(edit)
                  }
                : undefined
            }
            panels={panels}
            disabled={disabled}
            actionsDisabled={controlsDisabled}
            uploading={uploading}
            onUploadingChange={onUploadingChange}
            options={selectedNode.data.options ?? []}
            onAddRule={onAddRule}
            onSelect={(id) => select(id, true)}
            onRemove={remove}
            connections={
              <RouteCanvasConnections
                node={selectedNode}
                nodes={nodes}
                edges={graph.edges}
                problem={topologyProblem ?? undefined}
                disabled={!onChange || controlsDisabled}
                onConnect={connect}
              />
            }
          />
        ) : null
      }
      floating={
        <>
          <VisuallyHidden role="status">
            {selected ? `Selected ${selected.data.detailTitle ?? selected.data.title}` : 'No node selected'}
          </VisuallyHidden>
        </>
      }
    />
  )
}
