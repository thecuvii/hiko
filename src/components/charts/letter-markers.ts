import type { TimeSeriesMarker } from './time-series'

// The first 26 markers get letters in order, so a chart and its ChangeList name each change alike.
export function letterMarkers(markers: readonly TimeSeriesMarker[]) {
  return markers.slice(0, 26).map((marker, index) => ({ ...marker, letter: String.fromCharCode(65 + index) }))
}
