import * as stylex from '@stylexjs/stylex'
import { DashboardShift } from '@/components/layout/dashboard-shift'
import { chart, content, effect, space, text } from '@/styles/tokens.stylex'

const rise = stylex.keyframes({
  from: { clipPath: 'inset(100% 0 0 0 round 999px)' },
  to: { clipPath: 'inset(0 0 0 0 round 999px)' },
})

// Slots across the stretch from the oldest click to now, more as the card widens so they keep about the same
// spacing: 20 in a narrow card, 40, then 64 in a wide one.
const SLOTS = 40
const NARROW = '@container (width < 420px)'
const WIDE = '@container (width >= 760px)'
// A slot fills at this many clicks or the busiest slot's count, whichever is more, so a sparse stretch where no
// slot holds more than one click stays low rather than filling every slot that has one.
const FULL = 3

// When the latest clicks came, as a row of slots from the oldest to now. Each slot is a faint pill the clicks
// it holds fill from the bottom, as far as their share of the busiest slot or of a few clicks, whichever is
// more, so bursts stand tall and quiet stretches stay empty before any row is read. Bars firm up toward now
// and rise in the order the clicks came. The ends are labelled.
export function HomeClickRhythm({
  times,
  now,
  since,
}: {
  times: readonly number[]
  now: number
  // How the oldest end reads, such as "46 minutes ago".
  since: string
}) {
  const start = Math.min(...times)
  const span = Math.max(1, now - start)
  const rows = [SLOTS / 2, SLOTS, 64].map((slots) => {
    const counts = Array.from({ length: slots }, () => 0)
    for (const time of times) counts[Math.min(slots - 1, Math.floor(((time - start) / span) * slots))] += 1
    return { slots, counts, busiest: Math.max(FULL, ...counts) }
  })
  return (
    <div aria-hidden="true" {...stylex.props(styles.rhythm)}>
      <div {...stylex.props(styles.stage)}>
        {rows.map(({ slots, counts, busiest }) => (
          // A new snapshot draws afresh, so its bars rise again.
          <div
            key={`${slots}:${start}:${Math.max(...times)}`}
            {...stylex.props(
              styles.slots(slots),
              slots < SLOTS ? styles.narrow : slots > SLOTS ? styles.wide : styles.regular,
            )}
          >
            {counts.map((count, index) => (
              <DashboardShift key={index} as="div" xstyle={styles.slot}>
                {count > 0 && (
                  <span
                    {...stylex.props(
                      styles.clicks,
                      styles.share(
                        `${(count / busiest) * 100}%`,
                        0.65 + (0.35 * index) / (slots - 1),
                        `${(index * 14 * SLOTS) / slots}ms`,
                      ),
                    )}
                  />
                )}
              </DashboardShift>
            ))}
          </div>
        ))}
      </div>
      <div {...stylex.props(styles.ends)}>
        <span>{since}</span>
        <span>Now</span>
      </div>
    </div>
  )
}

const styles = stylex.create({
  rhythm: { display: 'flex', flexDirection: 'column', gap: space.sm, containerType: 'inline-size' },
  // Both rows stay rendered, one over the other, and the one not shown is only hidden: a row brought back from
  // display: none would replay its bars' rise on every resize across the width.
  stage: { position: 'relative', height: 44 },
  slots: (slots: number) => ({
    display: 'grid',
    gridTemplateColumns: `repeat(${slots}, minmax(0, 1fr))`,
    justifyItems: 'center',
    position: 'absolute',
    inset: 0,
  }),
  narrow: { visibility: { default: 'hidden', [NARROW]: 'visible' } },
  regular: { visibility: { default: 'visible', [NARROW]: 'hidden', [WIDE]: 'hidden' } },
  wide: { visibility: { default: 'hidden', [WIDE]: 'visible' } },
  // A slot narrower than its column, so the gaps stay even as the card widens.
  slot: {
    position: 'relative',
    width: 'min(6px, 60%)',
    height: '100%',
    borderRadius: 999,
    backgroundColor: chart.track,
    overflow: 'hidden',
  },
  // At least the pill's rounded end, however few the clicks, lit along the top edge.
  clicks: {
    position: 'absolute',
    insetInline: 0,
    bottom: 0,
    minHeight: 6,
    borderRadius: 999,
    backgroundImage: `linear-gradient(${chart.seriesHighlight}, ${chart.series})`,
    boxShadow: effect.barSheen,
    animationName: rise,
    animationDuration: { default: '420ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    animationTimingFunction: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
    animationFillMode: 'backwards',
  },
  // Its height, how firm it is by its distance from now, and when it rises.
  share: (height: string, opacity: number, delay: string) => ({ height, opacity, animationDelay: delay }),
  ends: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: text.xs,
    lineHeight: '14px',
    color: content.tertiary,
  },
})
