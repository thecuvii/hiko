import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateIcon } from '@/components/ui/empty-state-icon'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'

// Shown in place of a report when this instance has no analytics credentials.
export function AnalyticsUnavailable() {
  return (
    <Card>
      <EmptyState>
        <EmptyStateIcon>
          <AnalyticsIcon />
        </EmptyStateIcon>
        <EmptyStateTitle>Analytics is not set up</EmptyStateTitle>
        <EmptyStateDescription>
          Ask the instance administrator to finish the analytics setup
        </EmptyStateDescription>
      </EmptyState>
    </Card>
  )
}
