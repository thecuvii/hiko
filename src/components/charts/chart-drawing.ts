import * as stylex from '@stylexjs/stylex'
import { chart, content, space, text } from '@/styles/tokens.stylex'

const reveal = stylex.keyframes({
  from: { clipPath: 'inset(0 100% 0 0)' },
  to: { clipPath: 'inset(0 0 0 0)' },
})
const arrive = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })

// Home Traffic's drawing recipe, shared by cumulative and per-period series. Geometry and data semantics
// stay with each chart; the hairline, reveal, endpoint arrival and change guides stay the same.
export const chartDrawing = stylex.create({
  inset: { top: 8, bottom: 0 },
  svg: {
    position: 'absolute',
    inset: 0,
    display: 'block',
    width: '100%',
    height: '100%',
    overflow: 'visible',
    color: chart.series,
  },
  current: {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  },
  previous: {
    fill: 'none',
    stroke: content.tertiary,
    strokeOpacity: 0.5,
    strokeWidth: 1,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  },
  drawn: {
    animationName: reveal,
    animationDuration: { default: '900ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    animationTimingFunction: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  },
  endpoint: {
    color: chart.series,
    animationName: arrive,
    animationDuration: { default: '200ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    animationDelay: { default: '800ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    animationFillMode: 'backwards',
  },
  change: {
    position: 'absolute',
    bottom: 0,
    width: 1,
    marginLeft: -0.5,
    backgroundImage: `linear-gradient(${content.secondary}, transparent)`,
    opacity: 0.45,
  },
  legend: {
    display: 'flex',
    gap: space.lg,
    margin: 0,
    fontSize: text.sm,
    lineHeight: '18px',
    color: content.secondary,
  },
  legendItem: { display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' },
  legendMark: { width: 2, height: 10, borderRadius: 1 },
  legendCurrent: { backgroundColor: chart.series },
  legendPrevious: { backgroundColor: content.tertiary, opacity: 0.6 },
})
