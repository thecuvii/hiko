import * as stylex from '@stylexjs/stylex'
import { RelativeTime } from '@/components/ui/relative-time'
import { Tooltip } from '@/components/ui/tooltip'
import { TooltipContent } from '@/components/ui/tooltip-content'
import { TooltipTrigger } from '@/components/ui/tooltip-trigger'
import { focusRing } from '@/styles/focus-ring'
import { content, radius, space, text } from '@/styles/tokens.stylex'

// How long ago a visit came, opening on hover or focus to when it was where the visitor was, their time zone
// and place. Visits recorded before time zones were show the place only.
export function HomeClickTime({
  at,
  place,
  timeZone,
}: {
  at: number
  // Where the visit came from, such as "Tokyo, Japan".
  place: string
  // The visitor's IANA time zone; empty when unknown.
  timeZone: string
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={<span tabIndex={0} {...stylex.props(styles.trigger, focusRing.outside)} />}>
        <RelativeTime value={at} compact title={undefined} />
      </TooltipTrigger>
      <TooltipContent xstyle={styles.card}>
        <Facts at={at} place={place} timeZone={timeZone} />
      </TooltipContent>
    </Tooltip>
  )
}

// The facts read only while the tooltip is open, so closed rows never format their time zones.
function Facts({ at, place, timeZone }: { at: number; place: string; timeZone: string }) {
  const local = timeZone ? moment(at, timeZone) : null
  return (
    <dl {...stylex.props(styles.facts)}>
      {local && (
        <>
          <dt {...stylex.props(styles.term)}>Local time</dt>
          <dd {...stylex.props(styles.value)}>{local.time}</dd>
          <dt {...stylex.props(styles.term)}>Time zone</dt>
          <dd {...stylex.props(styles.value)}>
            {timeZone.replaceAll('_', ' ')} <span {...stylex.props(styles.offset)}>{local.offset}</span>
          </dd>
        </>
      )}
      <dt {...stylex.props(styles.term)}>Place</dt>
      <dd {...stylex.props(styles.value)}>{place}</dd>
    </dl>
  )
}

// A moment as read in a time zone, with the zone's offset then; null for a zone the runtime does not know.
function moment(at: number, timeZone: string) {
  try {
    const time = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(at)
    const offset = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset' })
      .formatToParts(at)
      .find((part) => part.type === 'timeZoneName')?.value
    return { time, offset: offset ?? '' }
  } catch {
    return null
  }
}

const styles = stylex.create({
  trigger: { borderRadius: radius.xs, cursor: 'default' },
  // A few facts rather than a one-line hint, so the tooltip takes a card's room.
  card: { paddingBlock: 10, paddingInline: space.md, maxWidth: 'none' },
  facts: {
    display: 'grid',
    gridTemplateColumns: 'auto auto',
    columnGap: space.lg,
    rowGap: space.xs,
    margin: 0,
    fontVariantNumeric: 'tabular-nums',
  },
  term: { color: content.tertiary },
  value: { margin: 0, color: content.primary, whiteSpace: 'nowrap' },
  offset: { fontSize: text.xs, color: content.secondary },
})
