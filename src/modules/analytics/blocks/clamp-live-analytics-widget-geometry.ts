export type LiveAnalyticsWidgetGeometry = { x: number; y: number; width: number; height: number }
export type LiveAnalyticsWidgetBounds = { width: number; height: number }

// A stage smaller than a widget's preferred minimum still contains the entire widget.
export function clampLiveAnalyticsWidgetGeometry(
  geometry: LiveAnalyticsWidgetGeometry,
  bounds: LiveAnalyticsWidgetBounds,
  minimum: LiveAnalyticsWidgetBounds,
): LiveAnalyticsWidgetGeometry {
  const finite = (value: number, fallback = 0) => (Number.isFinite(value) ? value : fallback)
  const width = Math.max(0, finite(bounds.width))
  const height = Math.max(0, finite(bounds.height))
  const minWidth = Math.min(width, Math.max(0, finite(minimum.width)))
  const minHeight = Math.min(height, Math.max(0, finite(minimum.height)))
  const widgetWidth = Math.min(width, Math.max(minWidth, finite(geometry.width, minWidth)))
  const widgetHeight = Math.min(height, Math.max(minHeight, finite(geometry.height, minHeight)))
  return {
    x: Math.min(width - widgetWidth, Math.max(0, finite(geometry.x))),
    y: Math.min(height - widgetHeight, Math.max(0, finite(geometry.y))),
    width: widgetWidth,
    height: widgetHeight,
  }
}
