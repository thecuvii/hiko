import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldGroup } from '@/components/ui/field-group'
import { useNow } from '@/components/ui/use-now'
import { AnalyticsShareExpiry } from './blocks/analytics-share-expiry'
import { Text } from '@/components/ui/text'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { errorMessage } from '@/components/ui/error-message'
import { toDateTimeLocal } from '@/components/ui/to-date-time-local'
import type { AnalyticsSelection } from './analytics.schema'
import { useViewerTimeZone } from './use-viewer-time-zone'
import { analyticsShares } from './analytics-shares'
import { AnalyticsShareScope } from './blocks/analytics-share-scope'

export function AnalyticsShareForm({ selection }: { selection: AnalyticsSelection }) {
  const filter = { ...selection, tz: useViewerTimeZone() }
  const preview = analyticsShares.usePreview(filter)
  const create = analyticsShares.useCreate()
  const now = useNow()
  const maxExpiresAt = preview.data?.maxExpiresAt ?? now + 30 * 86_400_000
  const [expires, setExpires] = useState(() => toDateTimeLocal(Date.now() + 7 * 86_400_000))
  const effectiveExpires =
    preview.data && new Date(expires).getTime() > maxExpiresAt ? toDateTimeLocal(maxExpiresAt) : expires
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        create.mutate({ filter, expiresAt: new Date(effectiveExpires).getTime() })
      }}
    >
      <FieldGroup>
        {preview.data && <AnalyticsShareScope {...preview.data} />}
        {preview.isPending && <Text role="status">Checking report scope…</Text>}
        {preview.isError && (
          <Alert>
            <AlertDescription>{errorMessage(preview.error)}</AlertDescription>
            <Button onClick={() => void preview.refetch()}>Try again</Button>
          </Alert>
        )}
        <Text size="sm">
          The time window and filters are fixed when you create the share. Late-arriving clicks may update
          totals. Includes totals, the trend and top breakdowns; excludes comparison periods, individual
          visits and internal link details. Data is retained for 90 days.
        </Text>
        <Field>
          <FieldLabel>Expires at</FieldLabel>
          <AnalyticsShareExpiry
            name="expiresAt"
            required
            value={effectiveExpires}
            onChange={(event) => setExpires(event.target.value)}
            min={toDateTimeLocal(now)}
            max={toDateTimeLocal(maxExpiresAt)}
          />
          <FieldDescription>
            Your local time. Choose an expiration within 30 days and the 90-day data retention window. You can
            revoke access sooner.
          </FieldDescription>
        </Field>
        {create.error && (
          <Alert>
            <AlertDescription>{errorMessage(create.error)}</AlertDescription>
          </Alert>
        )}
        <Button
          type="submit"
          variant="primary"
          disabled={create.isPending || !preview.data || preview.isError}
        >
          {create.isPending ? 'Creating…' : 'Create share'}
        </Button>
      </FieldGroup>
    </form>
  )
}
