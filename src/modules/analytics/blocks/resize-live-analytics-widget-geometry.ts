import { clampLiveAnalyticsWidgetGeometry } from './clamp-live-analytics-widget-geometry'
import type {
  LiveAnalyticsWidgetBounds,
  LiveAnalyticsWidgetGeometry,
} from './clamp-live-analytics-widget-geometry'

export type LiveAnalyticsWidgetResizeEdges = {
  left?: boolean
  right?: boolean
  top?: boolean
  bottom?: boolean
}

// Apply each pointer step to the contained rectangle so reversing at a limit is immediate.
export function resizeLiveAnalyticsWidgetGeometry(
  geometry: LiveAnalyticsWidgetGeometry,
  delta: { x: number; y: number },
  edges: LiveAnalyticsWidgetResizeEdges,
  bounds: LiveAnalyticsWidgetBounds,
  minimum: LiveAnalyticsWidgetBounds,
): LiveAnalyticsWidgetGeometry {
  const finite = (value: number) => (Number.isFinite(value) ? value : 0)
  const stageWidth = Math.max(0, finite(bounds.width))
  const stageHeight = Math.max(0, finite(bounds.height))
  const minWidth = Math.min(stageWidth, Math.max(0, finite(minimum.width)))
  const minHeight = Math.min(stageHeight, Math.max(0, finite(minimum.height)))
  const current = clampLiveAnalyticsWidgetGeometry(geometry, bounds, minimum)
  const right = current.x + current.width
  const bottom = current.y + current.height
  const x = edges.left ? Math.max(0, Math.min(right - minWidth, current.x + finite(delta.x))) : current.x
  const y = edges.top ? Math.max(0, Math.min(bottom - minHeight, current.y + finite(delta.y))) : current.y
  return {
    x,
    y,
    width: edges.left
      ? right - x
      : edges.right
        ? Math.min(stageWidth - x, Math.max(minWidth, current.width + finite(delta.x)))
        : current.width,
    height: edges.top
      ? bottom - y
      : edges.bottom
        ? Math.min(stageHeight - y, Math.max(minHeight, current.height + finite(delta.y)))
        : current.height,
  }
}
