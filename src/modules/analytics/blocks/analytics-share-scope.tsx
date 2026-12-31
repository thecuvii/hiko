import * as stylex from '@stylexjs/stylex'
import { Text } from '@/components/ui/text'
import { Badge } from '@/components/ui/badge'
import { background, radius, space, text } from '@/styles/tokens.stylex'
import { AnalyticsActiveFilters } from './analytics-active-filters'
import { analyticsDimensionTitles } from '@/modules/analytics/analytics-dimension-titles'
import { AnalyticsDimensionIcon } from './analytics-dimension-icon'
import { formatShareTime } from '@/modules/analytics/format-share-time'
import type { SharedAnalyticsScope, SharedAnalyticsWindow } from '@/modules/analytics/shared-analytics'

export function AnalyticsShareScope({
  scope,
  window,
}: {
  scope: SharedAnalyticsScope
  window: SharedAnalyticsWindow
}) {
  return (
    <div {...stylex.props(styles.scope)}>
      <strong>{scope.link ?? scope.domain ?? 'All links in this organization'}</strong>
      {scope.link && scope.domain && <Text size="sm">On {scope.domain}</Text>}
      <Text size="sm">
        {formatShareTime(window.start, scope.timeZone)} – {formatShareTime(window.end, scope.timeZone)} ·{' '}
        {scope.timeZone}
      </Text>
      <AnalyticsActiveFilters aria-label="Shared filters">
        <Badge>{scope.bots ? 'People, bots and link previews' : 'Human traffic only'}</Badge>
        {scope.filters.map((filter) => (
          <span key={filter.dimension} {...stylex.props(styles.filter)}>
            <AnalyticsDimensionIcon
              dimension={filter.dimension}
              value={filter.dimension === 'country' ? (filter.countryCode ?? undefined) : filter.label}
            />
            <span {...stylex.props(styles.filterLabel)}>
              {analyticsDimensionTitles[filter.dimension].filter}: {filter.label}
            </span>
          </span>
        ))}
      </AnalyticsActiveFilters>
    </div>
  )
}

const styles = stylex.create({
  filter: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xs,
    maxWidth: '100%',
    paddingInline: 6,
    paddingBlock: 2,
    borderRadius: radius.xs,
    backgroundColor: background.raised,
    fontSize: text.sm,
    fontWeight: 500,
    lineHeight: 1.4,
  },
  filterLabel: { minWidth: 0, overflowWrap: 'anywhere' },
  scope: { display: 'flex', flexDirection: 'column', gap: space.xs, overflowWrap: 'anywhere', minWidth: 0 },
})
