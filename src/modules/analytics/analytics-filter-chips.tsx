import { Button } from '@/components/ui/button'
import { analytics } from './analytics'
import { analyticsDimensions } from './analytics-dimensions'
import { analyticsDimensionTitles } from './analytics-dimension-titles'
import { AnalyticsDimensionIcon } from '@/modules/analytics/blocks/analytics-dimension-icon'
import { dimensionLabel } from './dimension-label'
import type { AnalyticsSelection } from './analytics.schema'
import { AnalyticsActiveFilters } from './blocks/analytics-active-filters'
import { AnalyticsFilterChip } from '@/modules/analytics/blocks/analytics-filter-chip'

// The drill-down filters in effect, each removable on its own.
export function AnalyticsFilterChips({
  selection,
  onChange,
}: {
  selection: AnalyticsSelection
  onChange: (selection: AnalyticsSelection) => void
}) {
  const { data } = analytics.useSummary(selection)
  const filters = analyticsDimensions.flatMap((dimension) => {
    const value = selection[dimension]
    if (value === undefined) return []
    // While the narrowed report loads, the previous one still knows the clicked row's name.
    const label =
      data?.filters.find((item) => item.dimension === dimension && item.value === value)?.label ??
      data?.breakdowns[dimension].find((item) => item.value === value)?.label ??
      (dimension === 'linkId' ? value : dimensionLabel(dimension, value))
    return [{ dimension, value, label: `${analyticsDimensionTitles[dimension].filter}: ${label}` }]
  })
  if (!filters.length) return null
  return (
    <AnalyticsActiveFilters aria-label="Filters">
      {filters.map(({ dimension, value, label }) => (
        <AnalyticsFilterChip
          key={dimension}
          icon={<AnalyticsDimensionIcon dimension={dimension} value={value} />}
          aria-label={`Remove filter ${label}`}
          onClick={() => onChange({ ...selection, [dimension]: undefined })}
        >
          {label}
        </AnalyticsFilterChip>
      ))}
      {filters.length > 1 && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() =>
            onChange({
              ...selection,
              ...Object.fromEntries(analyticsDimensions.map((dimension) => [dimension, undefined])),
            })
          }
        >
          Clear all
        </Button>
      )}
    </AnalyticsActiveFilters>
  )
}
