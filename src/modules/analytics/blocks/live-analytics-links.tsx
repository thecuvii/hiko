import * as stylex from '@stylexjs/stylex'
import { LinksIcon } from '@/components/icons/links-icon'
import { formatNumber } from '@/components/ui/format-number'
import { Skeleton } from '@/components/ui/skeleton'
import { focusRing } from '@/styles/focus-ring'
import { content, font, live, radius, space, text } from '@/styles/tokens.stylex'
import type { LiveAnalyticsResult } from '@/modules/analytics/live-analytics-result'
import { LiveAnalyticsLabel } from './live-analytics-label'

// The most clicked links in the window, each with a hairline bar against the busiest. Pressing one filters the
// whole dashboard when the consumer passes onSelect.
export function LiveAnalyticsLinks({
  data,
  onSelect,
}: {
  data?: LiveAnalyticsResult
  onSelect?: (linkId: string) => void
}) {
  const links = (data?.links ?? []).slice(0, 5)
  const most = Math.max(1, ...links.map((link) => link.visits))
  return (
    <section aria-label="Top links" {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.heading)}>
        <LiveAnalyticsLabel icon={<LinksIcon />}>Top links</LiveAnalyticsLabel>
        {onSelect && <span {...stylex.props(styles.scope)}>Select to filter</span>}
      </div>
      {!data ? (
        <div aria-hidden="true" {...stylex.props(styles.loading)}>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} width={`${92 - index * 14}%`} />
          ))}
        </div>
      ) : links.length === 0 ? (
        <p {...stylex.props(styles.empty)}>No links with clicks in this window</p>
      ) : (
        <ol {...stylex.props(styles.list)}>
          {links.map((link, index) => {
            const contents = (
              <>
                <span {...stylex.props(styles.rank)}>{index + 1}</span>
                <span {...stylex.props(styles.label)}>{link.label.replace(/^https?:\/\//, '')}</span>
                <span {...stylex.props(styles.count)}>{formatNumber(link.visits)}</span>
                <span aria-hidden="true" {...stylex.props(styles.track)}>
                  <span {...stylex.props(styles.bar, styles.width(`${(link.visits / most) * 100}%`))} />
                </span>
              </>
            )
            return (
              <li key={link.value}>
                {onSelect && link.value ? (
                  <button
                    type="button"
                    onClick={() => onSelect(link.value)}
                    title={link.label}
                    {...stylex.props(styles.row, styles.interactive, focusRing.inside)}
                  >
                    {contents}
                  </button>
                ) : (
                  <div title={link.label} {...stylex.props(styles.row)}>
                    {contents}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

const styles = stylex.create({
  root: { display: 'flex', flexDirection: 'column', gap: space.sm, minWidth: 0 },
  heading: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: space.sm },
  scope: { fontSize: text.xs, color: content.tertiary, whiteSpace: 'nowrap' },
  list: { margin: 0, padding: 0, listStyle: 'none' },
  row: {
    display: 'grid',
    gridTemplateColumns: '14px minmax(0, 1fr) auto',
    alignItems: 'center',
    columnGap: space.sm,
    rowGap: 4,
    width: '100%',
    minHeight: 30,
    padding: '3px 0',
    boxSizing: 'border-box',
    borderWidth: 0,
    borderRadius: radius.xs,
    backgroundColor: 'transparent',
    color: content.secondary,
    textAlign: 'start',
  },
  interactive: {
    cursor: 'pointer',
    color: { default: content.secondary, ':hover': content.primary },
    transitionProperty: 'color',
    transitionDuration: { default: '120ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    transitionTimingFunction: 'ease-out',
  },
  rank: {
    fontFamily: font.mono,
    fontSize: text.xs,
    color: content.tertiary,
    fontVariantNumeric: 'tabular-nums',
  },
  label: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontFamily: font.mono,
    fontSize: text.xs,
  },
  count: { fontSize: text.sm, color: content.primary, fontVariantNumeric: 'tabular-nums' },
  track: { gridColumn: '2 / -1', display: 'block', height: 2 },
  bar: {
    display: 'block',
    height: '100%',
    backgroundColor: live.linkBar,
  },
  width: (width: string) => ({ width }),
  empty: { margin: 0, paddingBlock: space.sm, fontSize: text.sm, color: content.secondary },
  loading: { display: 'flex', flexDirection: 'column', gap: space.md, paddingBlock: space.sm },
})
