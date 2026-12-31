import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { errorMessage } from '@/components/ui/error-message'
import { domains } from '@/modules/domains/domains'

// Links need a serving domain before any can be created.
export function LinkDomainNotice() {
  const { items, isPending, error } = domains.useAll()
  if (error)
    return (
      <Alert>
        <AlertDescription>{errorMessage(error)}</AlertDescription>
      </Alert>
    )
  if (isPending || items.some((domain) => domain.serving)) return null
  return (
    <Alert tone="neutral">
      <AlertDescription>Connect and verify a domain in Domains to create your first link.</AlertDescription>
    </Alert>
  )
}
