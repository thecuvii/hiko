import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties, KeyboardEvent, KeyboardEventHandler, RefObject } from 'react'
import type interact from 'interactjs'
import { clampLiveAnalyticsWidgetGeometry } from './clamp-live-analytics-widget-geometry'
import type {
  LiveAnalyticsWidgetBounds,
  LiveAnalyticsWidgetGeometry,
} from './clamp-live-analytics-widget-geometry'
import { resizeLiveAnalyticsWidgetGeometry } from './resize-live-analytics-widget-geometry'
import type { LiveAnalyticsWidgetResizeEdges } from './resize-live-analytics-widget-geometry'

type SavedLayout = { version: 1; x: number; y: number; width: number; height: number }
type WidgetAction = 'move' | 'resize'
type PointerActionEvent = {
  interaction: { stop: () => void }
  dx: number
  dy: number
  edges?: LiveAnalyticsWidgetResizeEdges
}
const desktopQuery = '(min-width: 1100px) and (min-height: 760px)'
const desktop = () => typeof window !== 'undefined' && window.matchMedia(desktopQuery).matches
const serverDesktop = () => false
const subscribeDesktop = (notify: () => void) => {
  const query = window.matchMedia(desktopQuery)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}

function parseLayout(value: string | null): SavedLayout | null {
  if (!value) return null
  try {
    const layout: unknown = JSON.parse(value)
    if (!layout || typeof layout !== 'object' || !('version' in layout) || layout.version !== 1) return null
    if (
      !('x' in layout) ||
      typeof layout.x !== 'number' ||
      !Number.isFinite(layout.x) ||
      layout.x < 0 ||
      layout.x > 1
    )
      return null
    if (
      !('y' in layout) ||
      typeof layout.y !== 'number' ||
      !Number.isFinite(layout.y) ||
      layout.y < 0 ||
      layout.y > 1
    )
      return null
    if (
      !('width' in layout) ||
      typeof layout.width !== 'number' ||
      !Number.isFinite(layout.width) ||
      layout.width <= 0
    )
      return null
    if (
      !('height' in layout) ||
      typeof layout.height !== 'number' ||
      !Number.isFinite(layout.height) ||
      layout.height <= 0
    )
      return null
    return { version: 1, x: layout.x, y: layout.y, width: layout.width, height: layout.height }
  } catch {
    return null
  }
}

function readLayout(key: string): SavedLayout | null {
  try {
    return parseLayout(window.localStorage.getItem(key))
  } catch {
    return null
  }
}

function resizeEdgesForCorner(corner: string | undefined): LiveAnalyticsWidgetResizeEdges | null {
  switch (corner) {
    case 'top-left':
      return { top: true, left: true }
    case 'top-right':
      return { top: true, right: true }
    case 'bottom-left':
      return { bottom: true, left: true }
    case 'bottom-right':
      return { bottom: true, right: true }
    default:
      return null
  }
}

// Widget-local rendering keeps the dashboard's existing children stable during arrangement.
export function useLiveAnalyticsWidget({
  id,
  label,
  canvasRef,
  storageKey,
  resetVersion,
  minWidth,
  minHeight,
}: {
  id: string
  label: string
  canvasRef: RefObject<HTMLDivElement | null>
  storageKey: string
  resetVersion: number
  minWidth: number
  minHeight: number
}): {
  ref: RefObject<HTMLDivElement | null>
  enabled: boolean
  style: CSSProperties | undefined
  active: WidgetAction | undefined
  onMoveKeyDown: KeyboardEventHandler<HTMLButtonElement>
  onResizeKeyDown: KeyboardEventHandler<HTMLButtonElement>
  announcement: string
} {
  const ref = useRef<HTMLDivElement>(null)
  const enabled = useSyncExternalStore(subscribeDesktop, desktop, serverDesktop)
  const [rendered, setRendered] = useState<{
    geometry: LiveAnalyticsWidgetGeometry | null
    active?: WidgetAction
  }>({ geometry: null })
  const [announcement, setAnnouncement] = useState('')
  const preference = useRef<{ key: string; layout: SavedLayout | null } | null>(null)
  // Native pointer events can arrive before React commits; accumulate every step synchronously.
  const geometry = useRef<LiveAnalyticsWidgetGeometry | null>(null)
  const interaction = useRef<{
    action: WidgetAction
    before: LiveAnalyticsWidgetGeometry | null
    origin: LiveAnalyticsWidgetGeometry
    pointer: { stop: () => void }
  } | null>(null)
  const frame = useRef(0)
  const lastBounds = useRef<LiveAnalyticsWidgetBounds>({ width: 0, height: 0 })
  const lastReset = useRef(resetVersion)
  const key = `${storageKey}:${id}`
  const minimum = { width: minWidth, height: minHeight }
  const bounds = () => ({
    width: canvasRef.current?.clientWidth ?? 0,
    height: canvasRef.current?.clientHeight ?? 0,
  })
  const measureDefaults = (): LiveAnalyticsWidgetGeometry | null => {
    const element = ref.current
    const canvas = canvasRef.current
    if (!element || !canvas) return null
    const widget = element.getBoundingClientRect()
    const stage = canvas.getBoundingClientRect()
    return {
      x: widget.left - stage.left - canvas.clientLeft + canvas.scrollLeft,
      y: widget.top - stage.top - canvas.clientTop + canvas.scrollTop,
      width: widget.width,
      height: widget.height,
    }
  }
  const renderGeometry = (next: LiveAnalyticsWidgetGeometry | null) => {
    geometry.current = next ? clampLiveAnalyticsWidgetGeometry(next, bounds(), minimum) : null
    setRendered({ geometry: geometry.current, active: interaction.current?.action })
  }
  const cancel = (announceCancellation = false) => {
    const previous = interaction.current
    if (!previous) return null
    interaction.current = null
    previous.pointer.stop()
    renderGeometry(previous.before)
    if (announceCancellation) setAnnouncement(`${label} ${previous.action} canceled.`)
    return previous.origin
  }
  const persist = () => {
    const current = geometry.current
    const saved = preference.current
    if (!current || !saved) return
    const stage = bounds()
    saved.layout = {
      version: 1,
      x: stage.width > current.width ? current.x / (stage.width - current.width) : 0,
      y: stage.height > current.height ? current.y / (stage.height - current.height) : 0,
      width: current.width,
      height: current.height,
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(saved.layout))
    } catch {
      /* Keep the current in-memory desktop preference. */
    }
  }
  const announce = (action: WidgetAction) => {
    const current = geometry.current
    if (!current) return
    setAnnouncement(
      action === 'move'
        ? `${label} moved to ${Math.round(current.x)} pixels from the left and ${Math.round(current.y)} pixels from the top.`
        : `${label} resized to ${Math.round(current.width)} by ${Math.round(current.height)} pixels.`,
    )
  }
  const change = (
    action: WidgetAction,
    delta: { x: number; y: number },
    edges?: LiveAnalyticsWidgetResizeEdges,
  ) => {
    const current = geometry.current ?? measureDefaults()
    if (!current) return
    renderGeometry(
      action === 'move'
        ? { ...current, x: current.x + delta.x, y: current.y + delta.y }
        : resizeLiveAnalyticsWidgetGeometry(current, delta, edges ?? {}, bounds(), minimum),
    )
  }
  const onKeyDown = (action: WidgetAction, event: KeyboardEvent<HTMLButtonElement>) => {
    if (!enabled) return
    if (event.key === 'Escape') {
      cancel(true)
      return
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      event.key
    ]
    if (!direction) return
    const edges =
      action === 'resize' ? resizeEdgesForCorner(event.currentTarget.dataset.liveWidgetResize) : null
    if (action === 'resize' && !edges) return
    event.preventDefault()
    event.stopPropagation()
    const previous = cancel()
    if (previous) renderGeometry(previous)
    const step = event.shiftKey ? 40 : 10
    change(action, { x: direction[0] * step, y: direction[1] * step }, edges ?? undefined)
    persist()
    announce(action)
  }
  const synchronize = useEffectEvent((restoreDefaults = false) => {
    const stage = bounds()
    if (stage.width <= 0 || stage.height <= 0) return
    const stageChanged =
      stage.width !== lastBounds.current.width || stage.height !== lastBounds.current.height
    if (restoreDefaults || stageChanged) {
      cancel()
      lastBounds.current = stage
      const layout = preference.current?.layout
      if (layout) {
        const size = clampLiveAnalyticsWidgetGeometry(
          { x: 0, y: 0, width: layout.width, height: layout.height },
          stage,
          minimum,
        )
        renderGeometry({
          ...size,
          x: layout.x * (stage.width - size.width),
          y: layout.y * (stage.height - size.height),
        })
      } else {
        renderGeometry(null)
      }
      return
    }
    if (interaction.current || geometry.current) return
    const defaults = measureDefaults()
    if (!defaults) return
    const contained = clampLiveAnalyticsWidgetGeometry(defaults, stage, minimum)
    if (
      contained.x !== defaults.x ||
      contained.y !== defaults.y ||
      contained.width !== defaults.width ||
      contained.height !== defaults.height
    )
      renderGeometry(contained)
  })
  // Measure CSS defaults after React has committed removal of the custom rectangle.
  useLayoutEffect(() => {
    if (enabled && rendered.geometry === null) synchronize()
  }, [enabled, rendered])
  const onResize = useEffectEvent(() => {
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      synchronize()
    })
  })
  const onStorage = useEffectEvent((event: StorageEvent) => {
    if (event.key !== key || !preference.current) return
    cancel()
    preference.current.layout = parseLayout(event.newValue)
    if (enabled) synchronize(true)
  })
  const onEscape = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (event.key !== 'Escape' || !interaction.current) return
    event.preventDefault()
    event.stopPropagation()
    cancel(true)
  })
  const onCancel = useEffectEvent(() => cancel(true))
  const start = useEffectEvent((action: WidgetAction, event: PointerActionEvent) => {
    const current = cancel() ?? geometry.current ?? measureDefaults()
    if (!current) {
      event.interaction.stop()
      return
    }
    interaction.current = { action, before: geometry.current, origin: current, pointer: event.interaction }
    lastBounds.current = bounds()
    renderGeometry(current)
  })
  const move = useEffectEvent((action: WidgetAction, event: PointerActionEvent) => {
    if (interaction.current?.action !== action) return
    if (action === 'resize' && !event.edges) return
    change(action, { x: event.dx, y: event.dy }, event.edges)
  })
  const finish = useEffectEvent(() => {
    const active = interaction.current
    if (!active) return
    interaction.current = null
    renderGeometry(geometry.current)
    persist()
    announce(active.action)
  })

  useEffect(() => {
    if (preference.current?.key !== key) preference.current = { key, layout: readLayout(key) }
    if (lastReset.current !== resetVersion) {
      lastReset.current = resetVersion
      preference.current.layout = null
      try {
        window.localStorage.removeItem(key)
      } catch {
        /* The in-memory layout still resets. */
      }
    }
    window.addEventListener('storage', onStorage)
    const element = ref.current
    const canvas = canvasRef.current
    if (!enabled || !element || !canvas) return () => window.removeEventListener('storage', onStorage)
    let disposed = false
    let interactable: ReturnType<typeof interact> | null = null
    // Clear custom geometry before measuring CSS defaults on the next frame.
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      synchronize(true)
    })
    const observer = new ResizeObserver(onResize)
    observer.observe(canvas)
    observer.observe(element)
    window.addEventListener('resize', onResize)
    document.addEventListener('fullscreenchange', onResize)
    document.addEventListener('keydown', onEscape, true)
    document.addEventListener('pointercancel', onCancel, true)
    window.addEventListener('blur', onCancel)
    void import('interactjs')
      .then(({ default: createInteractable }) => {
        if (disposed) return
        const instance = createInteractable(element)
        interactable = instance
        instance.styleCursor(false)
        instance.draggable({
          allowFrom: '[data-live-widget-move]',
          ignoreFrom: '[data-live-widget-resize]',
          inertia: false,
          autoScroll: false,
          listeners: {
            start: (event: PointerActionEvent) => start('move', event),
            move: (event: PointerActionEvent) => move('move', event),
            end: finish,
          },
        })
        instance.resizable({
          allowFrom: '[data-live-widget-resize]',
          edges: {
            left: '[data-live-widget-resize$="-left"]',
            right: '[data-live-widget-resize$="-right"]',
            top: '[data-live-widget-resize^="top-"]',
            bottom: '[data-live-widget-resize^="bottom-"]',
          },
          inertia: false,
          autoScroll: false,
          listeners: {
            start: (event: PointerActionEvent) => start('resize', event),
            move: (event: PointerActionEvent) => move('resize', event),
            end: finish,
          },
        })
      })
      .catch(() => {
        if (!disposed) setAnnouncement(`${label} layout can be adjusted with the arrow keys.`)
      })
    return () => {
      disposed = true
      interaction.current?.pointer.stop()
      interaction.current = null
      geometry.current = null
      interactable?.unset()
      observer.disconnect()
      if (frame.current) cancelAnimationFrame(frame.current)
      frame.current = 0
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('fullscreenchange', onResize)
      document.removeEventListener('keydown', onEscape, true)
      document.removeEventListener('pointercancel', onCancel, true)
      window.removeEventListener('blur', onCancel)
    }
  }, [canvasRef, enabled, key, label, minHeight, minWidth, resetVersion])

  const current = enabled ? rendered.geometry : null
  return {
    ref,
    enabled,
    style: current
      ? {
          left: current.x,
          top: current.y,
          right: 'auto',
          bottom: 'auto',
          width: current.width,
          height: current.height,
        }
      : undefined,
    active: enabled ? rendered.active : undefined,
    onMoveKeyDown: (event) => onKeyDown('move', event),
    onResizeKeyDown: (event) => onKeyDown('resize', event),
    announcement,
  }
}
