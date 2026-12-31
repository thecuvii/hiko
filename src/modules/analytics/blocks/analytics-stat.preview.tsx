import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Badge } from '@/components/ui/badge'
import { ClickIcon } from '@/components/icons/click-icon'
import { VisitorsIcon } from '@/components/icons/visitors-icon'
import { AnalyticsStat } from './analytics-stat'
import { AnalyticsStatSkeleton } from './analytics-stat-skeleton'
import { AnalyticsPreviewStatePicker, type AnalyticsPreviewState } from './analytics-preview-state-picker'
import { AnalyticsStatComparisonText } from './analytics-stat-comparison-text'
import { AnalyticsStatComparison } from './analytics-stat-comparison'
import { AnalyticsStatLabel } from './analytics-stat-label'
import { AnalyticsStatValue } from './analytics-stat-value'
import { AnalyticsStatGrid } from './analytics-stat-grid'

const values: Record<AnalyticsPreviewState, { clicks: string; visitors: string; comparison?: string }> = {
  full: { clicks: '1,234,567', visitors: '612' },
  few: { clicks: '1,234,567', visitors: '612' },
  empty: { clicks: '0', visitors: '0' },
  loading: { clicks: '—', visitors: '—' },
  error: { clicks: '—', visitors: '—', comparison: 'Report unavailable' },
  unavailable: { clicks: '—', visitors: '—', comparison: 'Analytics is not set up' },
}

export default function AnalyticsStatPreview() {
  const [state, setState] = useState<AnalyticsPreviewState>('full')
  const loading = state === 'loading'
  const value = values[state]
  return (
    <div {...stylex.props(styles.stack)}>
      <AnalyticsPreviewStatePicker value={state} onChange={setState} />
      <AnalyticsStatGrid>
        {loading ? (
          <AnalyticsStatSkeleton label="Clicks" icon={<ClickIcon />} />
        ) : (
          <AnalyticsStat>
            <AnalyticsStatLabel icon={<ClickIcon />}>Clicks</AnalyticsStatLabel>
            <AnalyticsStatValue>{value.clicks}</AnalyticsStatValue>
            <AnalyticsStatComparison>
              <Badge tone="success">+24%</Badge>
              <AnalyticsStatComparisonText>
                {value.comparison ?? '1,032,417 in the previous 24 hours'}
              </AnalyticsStatComparisonText>
            </AnalyticsStatComparison>
          </AnalyticsStat>
        )}
        {loading ? (
          <AnalyticsStatSkeleton label="Unique visitors" icon={<VisitorsIcon />} />
        ) : (
          <AnalyticsStat>
            <AnalyticsStatLabel icon={<VisitorsIcon />}>Unique visitors</AnalyticsStatLabel>
            <AnalyticsStatValue>{value.visitors}</AnalyticsStatValue>
            <AnalyticsStatComparison>
              <Badge tone="error">-13%</Badge>
              <AnalyticsStatComparisonText>
                {value.comparison ?? '701 in the previous 7 days'}
              </AnalyticsStatComparisonText>
            </AnalyticsStatComparison>
          </AnalyticsStat>
        )}
        <AnalyticsStat>
          <AnalyticsStatLabel icon={<ClickIcon />}>Clicks</AnalyticsStatLabel>
          <AnalyticsStatValue>48</AnalyticsStatValue>
          <AnalyticsStatComparison>
            <Badge tone="primary">New</Badge>
            <AnalyticsStatComparisonText>0 in the previous 24 hours</AnalyticsStatComparisonText>
          </AnalyticsStatComparison>
        </AnalyticsStat>
        <AnalyticsStat>
          <AnalyticsStatLabel icon={<VisitorsIcon />}>Unique visitors (sampled)</AnalyticsStatLabel>
          <AnalyticsStatValue>40,112</AnalyticsStatValue>
          <AnalyticsStatComparison>
            <AnalyticsStatComparisonText>No data kept for the previous 90 days</AnalyticsStatComparisonText>
          </AnalyticsStatComparison>
        </AnalyticsStat>
      </AnalyticsStatGrid>
    </div>
  )
}

const styles = stylex.create({ stack: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 } })
