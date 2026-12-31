import { createFileRoute } from '@tanstack/react-router'
import { PagePending } from '@/components/layout/page-pending'
import { HomePanel } from '@/modules/home/home-panel'
import { prefetchHome } from '@/modules/home/prefetch-home'

export const Route = createFileRoute('/org/$orgId/')({
  loader: ({ context, params }) => prefetchHome(context.queryClient, params.orgId, context.organization.role),
  component: HomePanel,
  pendingComponent: () => <PagePending title="Home" status="Loading home" />,
})
