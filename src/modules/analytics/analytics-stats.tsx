import type { ReactNode } from 'react'
import { ClickIcon } from '@/components/icons/click-icon'
import { VisitorsIcon } from '@/components/icons/visitors-icon'
import { Badge } from '@/components/ui/badge'
import { formatNumber } from '@/components/ui/format-number'
import { MorphFigure } from '@/components/ui/morph-figure'
import { Skeleton } from '@/components/ui/skeleton'
import { analytics } from './analytics'
import type { AnalyticsRange } from './analytics-ranges'
import type { AnalyticsSelection } from './analytics.schema'
import { AnalyticsStat } from '@/modules/analytics/blocks/analytics-stat'
import { AnalyticsStatComparison } from '@/modules/analytics/blocks/analytics-stat-comparison'
import { AnalyticsStatComparisonText } from '@/modules/analytics/blocks/analytics-stat-comparison-text'
import { AnalyticsStatLabel } from '@/modules/analytics/blocks/analytics-stat-label'
import { AnalyticsStatLiveline } from '@/modules/analytics/blocks/analytics-stat-liveline'
import { AnalyticsStatValue } from '@/modules/analytics/blocks/analytics-stat-value'
import { AnalyticsStatGrid } from '@/modules/analytics/blocks/analytics-stat-grid'

const periods: Record<AnalyticsRange, string> = {
  '24h': 'previous 24 hours',
  '3d': 'previous 3 days',
  '7d': 'previous 7 days',
  '30d': 'previous 30 days',
  '90d': 'previous 90 days',
  custom: 'previous period',
}

// Headline clicks and visitors, each against the period before when it is still retained and over the range,
// then any stats a page adds after them.
export function AnalyticsStats({
  selection,
  children,
}: {
  selection: AnalyticsSelection
  children?: ReactNode
}) {
  const { data, isPending, error } = analytics.useSummary(selection)
  const period = periods[selection.range]
  const metrics = [
    { key: 'visits', label: 'Clicks', icon: <ClickIcon /> },
    {
      key: 'visitors',
      label: data?.sampled ? 'Unique visitors (sampled)' : 'Unique visitors',
      icon: <VisitorsIcon />,
    },
  ] as const
  return (
    <AnalyticsStatGrid>
      {metrics.map(({ key, label, icon }) => {
        const value = data?.available ? data.current[key] : null
        const previous = data?.available ? (data.previous?.[key] ?? null) : null
        const change = previous && value !== null ? Math.round(((value - previous) / previous) * 100) : null
        return (
          <AnalyticsStat key={key}>
            <AnalyticsStatLabel icon={icon}>{label}</AnalyticsStatLabel>
            <AnalyticsStatValue>
              {isPending ? <Skeleton width={96} height={28} /> : value === null ? '—' : formatNumber(value)}
            </AnalyticsStatValue>
            <AnalyticsStatComparison>
              {isPending ? (
                <Skeleton width="52%" height={12} />
              ) : error ? (
                <AnalyticsStatComparisonText>Report unavailable</AnalyticsStatComparisonText>
              ) : !data?.available ? (
                <AnalyticsStatComparisonText>Analytics is not set up</AnalyticsStatComparisonText>
              ) : previous === null ? (
                <AnalyticsStatComparisonText>{`No data kept for the ${period}`}</AnalyticsStatComparisonText>
              ) : (
                <>
                  {change === null ? (
                    value !== null && value > 0 && <Badge tone="primary">New</Badge>
                  ) : (
                    <Badge tone={change > 0 ? 'success' : change < 0 ? 'error' : 'neutral'}>
                      <MorphFigure>{`${change > 0 ? '+' : ''}${change}%`}</MorphFigure>
                    </Badge>
                  )}
                  <AnalyticsStatComparisonText title={`${formatNumber(previous)} in the ${period}`}>
                    <MorphFigure>{formatNumber(previous)}</MorphFigure> in the {period}
                  </AnalyticsStatComparisonText>
                </>
              )}
            </AnalyticsStatComparison>
            <AnalyticsStatLiveline values={data?.available ? data.series.map((row) => row[key]) : []} />
          </AnalyticsStat>
        )
      })}
      {children}
    </AnalyticsStatGrid>
  )
}
