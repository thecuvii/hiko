import { CompareTable } from '@/components/charts/compare-table'
import { Section } from '@/components/layout/section'
import { SectionActions } from '@/components/layout/section-actions'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { errorMessage } from '@/components/ui/error-message'
import { pluralize } from '@/components/ui/pluralize'
import { Text } from '@/components/ui/text'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { AiSparkIcon } from '@/components/icons/ai-spark-icon'
import { MoversIcon } from '@/components/icons/movers-icon'
import { RouteIcon } from '@/components/icons/route-icon'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Spinner } from '@/components/ui/spinner'
import { assistant } from '@/modules/assistant/assistant'
import { analytics } from './analytics'
import { AnalyticsSummary } from '@/modules/analytics/blocks/analytics-summary'
import { AnalyticsCompareBody } from '@/modules/analytics/blocks/analytics-compare-body'
import { AnalyticsCompareSummary } from '@/modules/analytics/blocks/analytics-compare-summary'
import { AnalyticsSectionDescription } from '@/modules/analytics/blocks/analytics-section-description'
import { analyticsDimensions } from './analytics-dimensions'
import { AnalyticsDimensionIcon } from '@/modules/analytics/blocks/analytics-dimension-icon'
import { AnalyticsBreakdownLabel } from '@/modules/analytics/blocks/analytics-breakdown-label'
import { analyticsThresholds } from './analytics-thresholds'
import type { AnalyticsSelection } from './analytics.schema'
import { AnalyticsCompareSkeleton } from '@/modules/analytics/blocks/analytics-compare-skeleton'

// What made a selected stretch of the chart different: each value's clicks against the same hours a week
// earlier, largest gain or loss first. The top row can become a filter, and on request the assistant phrases
// the table in one sentence that cites its rows. The section stays in place without a selection, and its
// buttons stay focusable when they do not apply, so neither the layout nor keyboard focus jumps.
export function AnalyticsCompare({
  selection,
  span,
  label,
  onChange,
  onClear,
}: {
  selection: AnalyticsSelection
  span: { start: number; end: number } | null
  // The selected stretch as it reads, such as "Thu, Oct 1, 12:00 to 18:00".
  label: string | null
  onChange: (selection: AnalyticsSelection) => void
  onClear: () => void
}) {
  const { data, isPending, error } = analytics.useCompare(selection, span)
  const summarizer = assistant.useSummarizeCompare()
  const current =
    summarizer.variables && JSON.stringify(summarizer.variables) === JSON.stringify({ selection, span })
  // A refetch can change counts or row order without changing the selected filters and span.
  const summary =
    current && JSON.stringify(summarizer.summary?.compare) === JSON.stringify(data)
      ? summarizer.summary
      : undefined
  // The largest change on a dimension that can filter the report and is not filtered already.
  const filterOf = (dimension: string) =>
    analyticsDimensions.find((item) => item === dimension && selection[item] === undefined)
  const top = data?.rows.find((row) => filterOf(row.dimension))
  const filterable = top && filterOf(top.dimension)
  const ready = Boolean(span && data?.available && data.rows.length > 0)
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<MoversIcon />}>Compare</SectionTitle>
        <AnalyticsSectionDescription>
          {!span || !label
            ? 'Drag across the chart to compare a stretch with the same hours a week earlier'
            : `${label} against the same hours a week earlier`}
        </AnalyticsSectionDescription>
        <SectionActions>
          <Button
            size="sm"
            disabled={!top}
            title={top ? `Filter to ${top.label}` : undefined}
            aria-label={top ? `Filter to ${top.label}` : undefined}
            focusableWhenDisabled
            onClick={() => {
              if (top && filterable) onChange({ ...selection, [filterable]: top.value })
            }}
          >
            Filter to top row
          </Button>
          <Button
            size="sm"
            aria-busy={summarizer.pending}
            disabled={!ready || summarizer.pending}
            focusableWhenDisabled
            onClick={() => {
              if (span) summarizer.summarize({ selection, span })
            }}
          >
            {summarizer.pending ? (
              <Spinner>
                <AiSparkIcon />
              </Spinner>
            ) : (
              <AiSparkIcon />
            )}
            Summarize
          </Button>
          <Button size="sm" variant="ghost" disabled={!span} focusableWhenDisabled onClick={onClear}>
            Clear selection
          </Button>
        </SectionActions>
      </SectionHeader>
      {/* Always mounted, so the summary or its failure is announced when it arrives. */}
      <VisuallyHidden role="status">
        {summary
          ? `Summary: ${summary.sentence}`
          : current && summarizer.error
            ? errorMessage(summarizer.error)
            : ''}
      </VisuallyHidden>
      <Card>
        {span && (
          <AnalyticsCompareSummary aria-busy={Boolean(current && summarizer.pending)}>
            {current && summarizer.pending ? (
              <Text size="sm">Summarizing the selected comparison…</Text>
            ) : current && summarizer.error ? (
              <Alert tone="neutral">
                <AlertDescription>{errorMessage(summarizer.error)}</AlertDescription>
              </Alert>
            ) : summary ? (
              <AnalyticsSummary rows={summary.cites}>{summary.sentence}</AnalyticsSummary>
            ) : (
              <Text size="sm">Use Summarize for a sentence explaining the selected comparison.</Text>
            )}
          </AnalyticsCompareSummary>
        )}
        <AnalyticsCompareBody selected={Boolean(span)} aria-busy={isPending && Boolean(span)}>
          {!span ? (
            <Text size="sm">Select a stretch of up to 7 days to see which values changed</Text>
          ) : isPending ? (
            <AnalyticsCompareSkeleton />
          ) : error ? (
            <Text size="sm">{errorMessage(error)}</Text>
          ) : !data?.available ? (
            <Text size="sm">Analytics is not set up</Text>
          ) : data.rows.length === 0 ? (
            <Text size="sm">
              No value had {analyticsThresholds.compareRowClicks} clicks in either range, so there is nothing
              to compare
            </Text>
          ) : (
            <>
              <Text size="sm">
                {pluralize(data.totals.selected, 'click')} selected ·{' '}
                {pluralize(data.totals.baseline, 'click')} a week earlier
              </Text>
              <CompareTable
                caption={`${label ?? 'Selection'} compared with the same hours a week earlier`}
                highlighted={summary?.keys}
                selectedLabel="Selected"
                baselineLabel="Week before"
                rows={data.rows.map((row) => ({
                  key: row.key,
                  dimension: row.dimensionLabel,
                  value: (
                    <AnalyticsBreakdownLabel
                      icon={
                        row.dimension === 'outcome' ? (
                          <RouteIcon />
                        ) : (
                          <AnalyticsDimensionIcon dimension={row.dimension} value={row.value} />
                        )
                      }
                    >
                      {row.label}
                    </AnalyticsBreakdownLabel>
                  ),
                  selected: row.selected,
                  baseline: row.baseline,
                }))}
              />
              <Text size="sm">
                Values with under {analyticsThresholds.compareRowClicks} clicks on both sides are hidden
              </Text>
            </>
          )}
        </AnalyticsCompareBody>
      </Card>
    </Section>
  )
}
