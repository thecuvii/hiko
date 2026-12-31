import { Fragment } from 'react'
import * as stylex from '@stylexjs/stylex'
import { content, space, text } from '@/styles/tokens.stylex'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Text } from '@/components/ui/text'
import type { TimeSeriesMarker } from './time-series'
import { letterMarkers } from './letter-markers'
import { changeMarker } from './change-marker'

// The changes a TimeSeries letters with lettered, under the period they fall in, since their own labels may
// only carry a time. It fills its container and scrolls past it, so many changes never stretch the card.
export function ChangeList({
  markers,
  periodLabel,
}: {
  markers: readonly TimeSeriesMarker[]
  // Names a marker's period, such as "Oct 8".
  periodLabel: (key: string) => string
}) {
  const periods = new Map<string, ReturnType<typeof letterMarkers>>()
  for (const marker of letterMarkers(markers))
    periods.set(marker.key, [...(periods.get(marker.key) ?? []), marker])
  if (!periods.size)
    return (
      <Text size="sm" xstyle={styles.empty}>
        No changes in this period
      </Text>
    )
  return (
    <ScrollArea xstyle={styles.scroll}>
      <dl aria-label="Changes" {...stylex.props(styles.list)}>
        {[...periods].map(([key, changes]) => (
          <Fragment key={key}>
            <dt {...stylex.props(styles.period)}>{periodLabel(key)}</dt>
            {changes.map((marker) => (
              <dd key={marker.letter} {...stylex.props(styles.item)}>
                <span aria-hidden="true" {...stylex.props(changeMarker.root)}>
                  {marker.letter}
                </span>
                {marker.label}
              </dd>
            ))}
          </Fragment>
        ))}
      </dl>
    </ScrollArea>
  )
}

const styles = stylex.create({
  // Sized by its container, never by its rows.
  scroll: { flexGrow: 1, flexBasis: 0, contain: 'size' },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.xs,
    margin: 0,
    fontSize: text.sm,
    lineHeight: '20px',
    color: content.secondary,
  },
  period: {
    color: content.tertiary,
    fontVariantNumeric: 'tabular-nums',
    marginTop: { default: space.sm, ':first-child': 0 },
  },
  item: { display: 'flex', alignItems: 'flex-start', gap: space.xs, margin: 0 },
  empty: { display: 'grid', placeItems: 'center', flexGrow: 1 },
})
