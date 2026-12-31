import * as stylex from '@stylexjs/stylex'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { LinksTableSummary } from './links-table-summary'
import { LinksTableSummaryTotal } from './links-table-summary-total'
import { LinksTableSummaryTrend } from './links-table-summary-trend'
import { LinksTableSummaryUpdate } from './links-table-summary-update'
import { LinksTableSummaryTrendSlot } from './links-table-summary-trend-slot'

const daily = [
  31, 28, 40, 36, 52, 47, 44, 61, 58, 55, 70, 66, 49, 62, 81, 77, 90, 72, 68, 95, 102, 88, 79, 110, 97, 104,
  121, 99, 93, 118,
]

// The line above the links table: after counts moved under "Most clicks", while loading, and without analytics.
export default function LinksTableSummaryPreview() {
  return (
    <div {...stylex.props(styles.stack)}>
      <LinksTableSummary>
        <LinksTableSummaryTotal value="2,269">
          clicks on matching links in the last 30 days
        </LinksTableSummaryTotal>
        <LinksTableSummaryTrendSlot>
          <LinksTableSummaryTrend values={daily} label="Daily clicks on matching links" />
        </LinksTableSummaryTrendSlot>
        <LinksTableSummaryUpdate aria-live="polite">
          23 new clicks
          <Button size="sm">Re-sort now</Button>
        </LinksTableSummaryUpdate>
      </LinksTableSummary>
      <LinksTableSummary>
        <LinksTableSummaryTotal value={<Skeleton width={32} height={12} />}>
          clicks on matching links in the last 30 days
        </LinksTableSummaryTotal>
        <LinksTableSummaryTrendSlot>
          <Skeleton width={160} height={24} />
        </LinksTableSummaryTrendSlot>
        <LinksTableSummaryUpdate aria-live="polite" />
      </LinksTableSummary>
      <LinksTableSummary>
        <LinksTableSummaryTotal value="—">
          clicks on matching links in the last 30 days
        </LinksTableSummaryTotal>
        <LinksTableSummaryTrendSlot />
        <LinksTableSummaryUpdate aria-live="polite">Analytics is not set up</LinksTableSummaryUpdate>
      </LinksTableSummary>
    </div>
  )
}

const styles = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 880 },
})
