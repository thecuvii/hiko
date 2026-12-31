import { createFileRoute } from '@tanstack/react-router'
import { PagePending } from '@/components/layout/page-pending'
import { DomainsPanel } from '@/modules/domains/domains-panel'

export const Route = createFileRoute('/org/$orgId/domains/')({
  ssr: false,
  // The collection decides how many hostname groups exist.
  pendingComponent: () => <PagePending title="Domains" status="Loading domains" />,
  component: DomainsPanel,
})
