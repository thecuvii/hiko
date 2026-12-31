import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { formatDate } from '@/components/ui/format-date'
import { useNow } from '@/components/ui/use-now'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import type { AnalyticsShareSummary } from './analytics-share'
import { AnalyticsShareScope } from './blocks/analytics-share-scope'
import { RevokeAnalyticsShareButton } from './revoke-analytics-share-button'

const labels = { active: 'Active', revoked: 'Revoked', expired: 'Expired' }

export function AnalyticsShareItem({ share }: { share: AnalyticsShareSummary }) {
  const now = useNow(1_000)
  const status = share.status === 'active' && share.expiresAt <= now ? 'expired' : share.status
  return (
    <Card>
      <PageHeaderActions>
        <Badge tone={status === 'active' ? 'success' : 'neutral'}>{labels[status]}</Badge>
        <Text size="sm">Expires {formatDate(share.expiresAt, true)}</Text>
      </PageHeaderActions>
      <AnalyticsShareScope scope={share.scope} window={share.window} />
      {status === 'active' && share.url && (
        <PageHeaderActions>
          <Button
            nativeButton={false}
            render={
              <a href={share.url} target="_blank" rel="noreferrer">
                Open report
              </a>
            }
          />
          <CopyButton value={share.url} label="Copy share URL" />
          <RevokeAnalyticsShareButton id={share.id} />
        </PageHeaderActions>
      )}
    </Card>
  )
}
