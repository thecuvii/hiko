import { createFileRoute } from '@tanstack/react-router'
import { PagePending } from '@/components/layout/page-pending'
import { OrganizationSettings } from '@/modules/organizations/organization-settings'
import { useSyncPending } from '@/modules/sync/use-sync-pending'

export const Route = createFileRoute('/org/$orgId/settings/')({
  ssr: false,
  component: Page,
})

// Whether the viewer may leave depends on the roster, which the first sync supplies.
function Page() {
  if (useSyncPending()) return <PagePending title="General" status="Loading settings" />
  return <OrganizationSettings />
}
