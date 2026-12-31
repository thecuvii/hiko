import { InfoIcon } from '@/components/icons/info-icon'
import { AppShellBanner } from '@/components/layout/app-shell-banner'
import { AppShellBannerAction } from '@/components/layout/app-shell-banner-action'
import { AppShellBannerMessage } from '@/components/layout/app-shell-banner-message'
import { Button } from '@/components/ui/button'

// This metadata failure is independent of the authorized page; keep retry and recovered states in one slot.
export function WorkspaceDataBanner({
  available,
  pending,
  onRetry,
  onDismiss,
}: {
  available: boolean
  pending: boolean
  onRetry: () => void
  onDismiss: () => void
}) {
  return (
    <AppShellBanner aria-label="Workspace data" retained>
      <InfoIcon />
      <AppShellBannerMessage role="status" retained>
        {available ? 'Workspace data is available.' : 'Workspace data is unavailable. This page still works.'}
      </AppShellBannerMessage>
      <AppShellBannerAction>
        {available ? (
          <Button size="sm" onClick={onDismiss}>
            Dismiss
          </Button>
        ) : (
          <Button size="sm" disabled={pending} aria-busy={pending || undefined} onClick={onRetry}>
            Try again
          </Button>
        )}
      </AppShellBannerAction>
    </AppShellBanner>
  )
}
