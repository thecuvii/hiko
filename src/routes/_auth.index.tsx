import { createFileRoute, redirect } from '@tanstack/react-router'
import { sessionQueryOptions } from '@/modules/organizations/session.query'
import { Login } from '@/modules/auth/login'

export const Route = createFileRoute('/_auth/')({
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.fetchQuery(sessionQueryOptions())
    if (!session) return
    throw redirect({ to: '/org/$orgId', params: { orgId: session.organizationId }, search: {} })
  },
  component: Home,
})

function Home() {
  return <Login />
}
