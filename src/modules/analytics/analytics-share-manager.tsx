import { Text } from '@/components/ui/text'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Separator } from '@/components/ui/separator'
import { analyticsShares } from './analytics-shares'
import { AnalyticsShareForm } from './analytics-share-form'
import { AnalyticsShareItem } from './analytics-share-item'
import type { AnalyticsSelection } from './analytics.schema'

export function AnalyticsShareManager({ selection }: { selection: AnalyticsSelection }) {
  const query = analyticsShares.useAll()
  return (
    <>
      <AnalyticsShareForm selection={selection} />
      <Separator />
      <strong>Organization shares</strong>
      {query.isPending ? (
        <Text role="status">Loading shares…</Text>
      ) : query.isError ? (
        <Alert>
          <AlertDescription>Shares could not be loaded.</AlertDescription>
          <Button onClick={() => void query.refetch()}>Try again</Button>
        </Alert>
      ) : query.data?.length ? (
        query.data.map((share) => <AnalyticsShareItem key={share.id} share={share} />)
      ) : (
        <Text>No reports shared yet.</Text>
      )}
    </>
  )
}
