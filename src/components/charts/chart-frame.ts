import * as stylex from '@stylexjs/stylex'
import { background, border, chart, content, radius, text } from '@/styles/tokens.stylex'

// Room on the left of a plot for its gridline values. StyleX reads the local constant; pointer math imports
// the export.
const GUTTER = 40
export const CHART_GUTTER = GUTTER

// The frame charts are set in: hairline gridlines whose values sit in the gutter, a rule that marks the
// reading, a quiet 22px band of small-capital time labels, and the bar data marks share. Charts place gridlines
// and ticks with their own positions.
export const chartFrame = stylex.create({
  gridLabel: {
    position: 'absolute',
    left: 0,
    transform: 'translateY(-50%)',
    fontSize: text.xs,
    lineHeight: 1,
    color: content.tertiary,
    fontVariantNumeric: 'tabular-nums',
  },
  grid: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: border.subtle,
  },
  baseline: { borderTopColor: border.default },
  // The gutter column beside a plot, and the plot's area after it; charts set the vertical insets.
  gutter: { position: 'absolute', left: 0, width: GUTTER },
  area: { position: 'absolute', right: 0, left: GUTTER },
  // Starts a block in line with the plot.
  afterGutter: { marginLeft: GUTTER },
  rule: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 0,
    borderLeftWidth: 1,
    borderLeftStyle: 'solid',
    borderLeftColor: content.tertiary,
    opacity: 0.5,
    pointerEvents: 'none',
  },
  axis: {
    position: 'relative',
    height: 22,
    marginLeft: GUTTER,
    borderRadius: radius.xs,
    backgroundColor: background.band,
    overflow: 'hidden',
  },
  tick: {
    position: 'absolute',
    top: 0,
    lineHeight: '22px',
    fontSize: 10,
    fontWeight: 500,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: content.tertiary,
    whiteSpace: 'nowrap',
    transform: 'translateX(-50%)',
    fontVariantNumeric: 'tabular-nums',
  },
  tickCurrent: { color: content.primary },
  // Labels near the ends of the band keep inside it.
  tickStart: { left: 8, transform: 'none' },
  tickEnd: { right: 8, transform: 'none' },
  bar: { minWidth: 2, borderRadius: 2, backgroundColor: chart.series },
})
