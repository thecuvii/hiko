import * as stylex from '@stylexjs/stylex'
import { m } from 'motion/react'
import { formatDifference } from '@/components/charts/format-difference'
import { dashboardTiers } from '@/components/layout/dashboard-tiers.stylex'
import { DashboardShift } from '@/components/layout/dashboard-shift'
import { border, state, text } from '@/styles/tokens.stylex'

// Room at each end of the scale for the change written beside its bar.
const LABEL = 44
// Bars grow out of the axis with the spring the dashboard settles with; their numbers follow them in.
const grow = { type: 'spring', visualDuration: 0.45, bounce: 0.08 } as const
const follow = { duration: 0.2, delay: 0.18, ease: 'easeOut' } as const

// A link's change as a bar from a zero shared by the whole list: gains run right, losses left, on one scale,
// so a loss of 900 reads twice as long as a gain of 450. The zero sits where the list's largest loss and gain
// together fill the width. The change is written at the bar's end, so color and length are never the only
// cues; rows stack their zero segments into one axis. Bars grow out of the axis once, when they first show; a
// tier crossing carries each bar to its new length and its change to the bar's new end.
export function HomeMoverBar({
  change,
  gain,
  loss,
}: {
  change: number
  // The list's largest gain and largest loss, both as positive numbers.
  gain: number
  loss: number
}) {
  const range = Math.max(1, gain + loss)
  const room = `(100% - ${LABEL * 2}px)`
  const zero = `calc(${LABEL}px + ${room} * ${loss / range})`
  const length = `calc(${room} * ${Math.abs(change) / range})`
  return (
    <span aria-hidden="true" {...stylex.props(styles.track)}>
      <span {...stylex.props(styles.zero, styles.at(zero))} />
      {change !== 0 && (
        <DashboardShift
          resize
          xstyle={[
            styles.bar,
            change > 0 ? styles.span(zero, length) : styles.span(`calc(${zero} - ${length})`, length),
          ]}
        >
          <m.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={grow}
            {...stylex.props(styles.fill, change > 0 ? styles.gain : styles.loss)}
          />
        </DashboardShift>
      )}
      <DashboardShift
        xstyle={[
          styles.label,
          change < 0
            ? styles.at(`calc(${zero} - ${length} - 6px)`)
            : styles.at(`calc(${zero} + ${length} + 6px)`),
        ]}
      >
        <m.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={follow}
          {...stylex.props(
            styles.text,
            change > 0 ? styles.gainText : change < 0 && styles.lossText,
            change < 0 && styles.leftward,
          )}
        >
          {formatDifference(change)}
        </m.span>
      </DashboardShift>
    </span>
  )
}

const styles = stylex.create({
  // A compact card has no room for the scale; HomeMoverChange says the change there instead.
  track: {
    position: 'relative',
    display: { default: 'block', [dashboardTiers.compact]: 'none' },
    alignSelf: 'stretch',
    minWidth: 160,
  },
  zero: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    marginLeft: -0.5,
    backgroundColor: border.default,
  },
  at: (left: string) => ({ left }),
  bar: { position: 'absolute', top: 'calc(50% - 3px)', height: 6 },
  span: (left: string, width: string) => ({ left, width }),
  fill: { display: 'block', width: '100%', height: '100%' },
  // Each bar grows from the axis: gains from their left end, losses from their right.
  gain: {
    borderRadius: '0 2px 2px 0',
    backgroundColor: state.successForeground,
    transformOrigin: 'left center',
  },
  loss: { borderRadius: '2px 0 0 2px', backgroundColor: state.errorText, transformOrigin: 'right center' },
  // The change's place at the bar's end; the text inside centers on the row and, for a loss, ends there.
  label: { position: 'absolute', top: 0, bottom: 0, display: 'flex', alignItems: 'center' },
  text: {
    display: 'block',
    fontSize: text.sm,
    lineHeight: 1,
    fontWeight: 500,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },
  leftward: { transform: 'translateX(-100%)' },
  gainText: { color: state.successForeground },
  lossText: { color: state.errorText },
})
