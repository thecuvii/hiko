import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { EditedIcon } from '@/components/icons/edited-icon'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'
import { AnalyticsSectionDescription } from './analytics-section-description'

// The changes lettered on clicks over time, in a card of their own beside it; as tall as the trend, or a
// fixed height once stacked under it. While loading, placeholder rows stand in for the list.
export function AnalyticsChangesCard({
  children,
  loading = false,
}: {
  children?: ReactNode
  loading?: boolean
}) {
  return (
    <Card render={<section aria-label="Changes" />} xstyle={styles.card}>
      <SectionHeader>
        <SectionTitle icon={<EditedIcon />}>Changes</SectionTitle>
        <AnalyticsSectionDescription>Lettered on the chart</AnalyticsSectionDescription>
      </SectionHeader>
      {loading ? (
        <div aria-hidden="true" {...stylex.props(styles.rows)}>
          <Skeleton width={48} />
          <Skeleton width="80%" />
          <Skeleton width="60%" />
        </div>
      ) : (
        children
      )}
    </Card>
  )
}

const styles = stylex.create({
  card: { minHeight: { default: 0, [breakpoints.content]: 240 } },
  rows: { display: 'flex', flexDirection: 'column', gap: space.sm },
})
