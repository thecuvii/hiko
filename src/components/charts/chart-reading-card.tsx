import * as stylex from '@stylexjs/stylex'
import { useCallback, useState, type ReactNode } from 'react'
import { AnimatePresence, LazyMotion, m, useReducedMotion } from 'motion/react'
import { formatNumber } from '@/components/ui/format-number'
import { MorphFigure } from '@/components/ui/morph-figure'
import { background, border, content, effect, font, radius, space, state, text } from '@/styles/tokens.stylex'
import { chartDrawing } from './chart-drawing'
import { chartGlide } from './chart-glide'
import { formatDifference } from './format-difference'
import { loadChartMotionFeatures } from './load-chart-motion-features'
import { useMeasuredSize } from './use-measured-size'

export type ChartReadingRow = {
  key: string
  label: string
  value: number
  // The line the row reads, keyed to the legend; rows without one are not drawn.
  mark?: 'current' | 'previous'
  // A quieter figure before the value, such as its share.
  aside?: string
}

const appear = { duration: 0.16, ease: 'easeOut' } as const

// The reading as a small card beside the point being read, so each value sits by the line it reads: a title
// for the moment, a row per line, the first marked row carrying its gap to the previous one, colored for ahead
// or behind, a row's aside before its value, then a note. It flips to the point's left past the middle and slides along its own height with the
// point, so it never leaves the plot. It grows from the point and shrinks back into it, eases to new sizes, and with glide follows the point.
export function ChartReadingCard({
  open,
  x,
  y,
  title,
  rows,
  note,
  glide = false,
  children,
}: {
  open: boolean
  // The point's position across and down the plot, from 0 to 100.
  x: number
  y: number
  // The moment, or what is read, such as a country with its flag.
  title: ReactNode
  rows: readonly ChartReadingRow[]
  note?: string
  glide?: boolean
  // Anything else the moment holds, such as changes, under a hairline.
  children?: ReactNode
}) {
  const still = useReducedMotion() === true
  const { ref, size } = useMeasuredSize()
  const [boundsWidth, setBoundsWidth] = useState<number | null>(null)
  const anchorRef = useCallback((element: HTMLElement | null) => {
    const host = element?.offsetParent instanceof HTMLElement ? element.offsetParent : null
    if (!host) return
    const update = () => {
      const width = host.clientWidth
      setBoundsWidth((current) => (current === width ? current : width))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(host)
    return () => observer.disconnect()
  }, [])
  const move = still || !glide ? { duration: 0 } : chartGlide
  const previous = rows.find((row) => row.mark === 'previous')
  // Without a legend to key to, rows keep no room for marks.
  const marked = rows.some((row) => row.mark)
  const measured = size !== null && boundsWidth !== null && boundsWidth > 0
  const placeX = (() => {
    if (!measured) return x > 55 ? '-100%' : '0%'
    const gap = 12
    const anchorX = (x / 100) * boundsWidth
    const minTx = -anchorX - gap
    const maxTx = boundsWidth - anchorX - gap - size.width
    if (maxTx < minTx) return `${(boundsWidth - size.width) / 2 - anchorX - gap}px`
    const rightTx = 0
    const leftTx = -(size.width + gap * 2)
    const fitsRight = rightTx <= maxTx
    const fitsLeft = leftTx >= minTx
    if (x > 55) {
      if (fitsLeft) return `${leftTx}px`
      if (fitsRight) return `${rightTx}px`
    } else {
      if (fitsRight) return `${rightTx}px`
      if (fitsLeft) return `${leftTx}px`
    }
    const centeredTx = -size.width / 2 - gap
    return `${Math.min(maxTx, Math.max(minTx, centeredTx))}px`
  })()
  const place = { x: placeX, y: `${-y}%` }
  const placeTransition = measured ? move : { duration: 0 }
  return (
    <LazyMotion features={loadChartMotionFeatures} strict>
      <AnimatePresence>
        {open && (
          <m.div
            key="card"
            ref={anchorRef}
            aria-hidden="true"
            initial={{ left: `${x}%`, top: `${y}%`, opacity: 0, scale: still ? 1 : 0.96 }}
            animate={{ left: `${x}%`, top: `${y}%`, opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: still ? 1 : 0.96 }}
            transition={{
              default: move,
              opacity: still ? { duration: 0 } : appear,
              scale: still ? { duration: 0 } : appear,
            }}
            {...stylex.props(styles.anchor)}
          >
            <m.div
              initial={place}
              animate={place}
              transition={placeTransition}
              {...stylex.props(styles.place)}
            >
              <m.div
                initial={false}
                animate={size ?? undefined}
                transition={still ? { duration: 0 } : chartGlide}
                {...stylex.props(styles.card)}
              >
                <div ref={ref} {...stylex.props(styles.content)}>
                  <p {...stylex.props(styles.title)}>{title}</p>
                  <dl {...stylex.props(styles.rows)}>
                    {rows.map((row) => (
                      <div key={row.key} {...stylex.props(styles.row)}>
                        <dt {...stylex.props(styles.label)}>
                          {marked && (
                            <span
                              {...stylex.props(
                                chartDrawing.legendMark,
                                row.mark === 'current' && chartDrawing.legendCurrent,
                                row.mark === 'previous' && chartDrawing.legendPrevious,
                                !row.mark && styles.unmarked,
                              )}
                            />
                          )}
                          {row.label}
                        </dt>
                        <dd {...stylex.props(styles.figures)}>
                          {row.mark === 'current' && previous && (
                            <MorphFigure
                              xstyle={[
                                styles.gap,
                                row.value > previous.value
                                  ? styles.ahead
                                  : row.value < previous.value && styles.behind,
                              ]}
                            >
                              {formatDifference(row.value - previous.value)}
                            </MorphFigure>
                          )}
                          {row.aside && <MorphFigure xstyle={styles.gap}>{row.aside}</MorphFigure>}
                          <MorphFigure xstyle={styles.value}>{formatNumber(row.value)}</MorphFigure>
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {note && <p {...stylex.props(styles.note)}>{note}</p>}
                  {children && <div {...stylex.props(styles.extra)}>{children}</div>}
                </div>
              </m.div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </LazyMotion>
  )
}

const styles = stylex.create({
  // A point with no size at the reading; the card hangs off it and grows from it.
  anchor: { position: 'absolute', zIndex: 1, width: 0, height: 0, pointerEvents: 'none' },
  // The space either side keeps the card clear of the point whichever side it is on.
  place: { position: 'absolute', top: 0, left: 0, paddingInline: 12 },
  card: {
    overflow: 'hidden',
    borderRadius: radius.sm,
    backgroundColor: background.raised,
    boxShadow: effect.floating,
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.xs,
    width: 'max-content',
    minWidth: 160,
    maxWidth: 280,
    paddingBlock: space.sm,
    paddingInline: space.md,
    boxSizing: 'border-box',
    fontSize: text.xs,
    lineHeight: '16px',
    color: content.secondary,
  },
  title: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    margin: 0,
    color: content.tertiary,
    fontVariantNumeric: 'tabular-nums',
  },
  rows: { display: 'flex', flexDirection: 'column', gap: 2, margin: 0 },
  row: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: space.lg },
  label: { display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' },
  unmarked: { visibility: 'hidden' },
  figures: {
    display: 'flex',
    gap: space.sm,
    margin: 0,
    fontFamily: font.mono,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },
  value: { fontWeight: 500, color: content.primary },
  gap: { color: content.tertiary },
  ahead: { color: state.successForeground },
  behind: { color: state.errorText },
  // In line with the row labels, after their marks.
  note: { margin: 0, paddingLeft: 8, fontFamily: font.mono, color: content.tertiary, whiteSpace: 'nowrap' },
  extra: {
    marginTop: space.xs,
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: border.subtle,
  },
})
