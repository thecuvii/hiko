import { Button } from '@/components/ui/button'
import { formatNumber } from '@/components/ui/format-number'
import { MorphFigure } from '@/components/ui/morph-figure'
import { pluralize } from '@/components/ui/pluralize'
import { Skeleton } from '@/components/ui/skeleton'
import { LinksTableSummary } from '@/modules/links/blocks/links-table-summary'
import { LinksTableSummaryTotal } from '@/modules/links/blocks/links-table-summary-total'
import { LinksTableSummaryTrend } from '@/modules/links/blocks/links-table-summary-trend'
import { LinksTableSummaryUpdate } from '@/modules/links/blocks/links-table-summary-update'
import { LinksTableSummaryTrendSlot } from '@/modules/links/blocks/links-table-summary-trend-slot'
import { dailyClicksLabel } from './daily-clicks-label'

// Clicks summed over every link the filters match, updated in place. When counts moved after a click-based
// order was fixed, it offers to re-sort instead of moving rows; otherwise it explains missing numbers or an
// order that fell back.
export function LinksClicksSummary({
  clicks,
  updating,
  fresh,
  note,
  onResort,
}: {
  // Undefined while loading or still counting, null while analytics are unavailable.
  clicks: { total: number; daily: number[] } | null | undefined
  // The numbers still describe the previous filters.
  updating: boolean
  // Clicks counted since the rows were ordered.
  fresh: number
  // Why numbers are missing or the order fell back, shown at the end of the line.
  note?: string
  // Only for orders that depend on counts.
  onResort?: () => void
}) {
  return (
    <LinksTableSummary aria-busy={updating}>
      <LinksTableSummaryTotal
        value={
          clicks === undefined ? (
            <Skeleton width={32} height={12} />
          ) : clicks === null ? (
            '—'
          ) : (
            <MorphFigure>{formatNumber(clicks.total)}</MorphFigure>
          )
        }
      >
        {clicks?.total === 1 ? 'click' : 'clicks'} on matching links in the last 30 days
      </LinksTableSummaryTotal>
      <LinksTableSummaryTrendSlot>
        {clicks === undefined ? (
          <Skeleton width={160} height={24} />
        ) : (
          clicks && (
            <LinksTableSummaryTrend
              values={clicks.daily}
              label={dailyClicksLabel('Daily clicks on matching links', clicks.daily)}
              tone={clicks.total ? 'default' : 'muted'}
            />
          )
        )}
      </LinksTableSummaryTrendSlot>
      <LinksTableSummaryUpdate aria-live="polite">
        {onResort && fresh > 0 ? (
          <>
            <MorphFigure>{pluralize(fresh, 'new click')}</MorphFigure>
            <Button size="sm" onClick={onResort}>
              Re-sort now
            </Button>
          </>
        ) : (
          note
        )}
      </LinksTableSummaryUpdate>
    </LinksTableSummary>
  )
}
