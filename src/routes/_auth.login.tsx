import { createFileRoute, redirect } from '@tanstack/react-router'
import { Login } from '@/modules/auth/login'
import { safeRedirect } from '@/modules/auth/safe-redirect'
import { sessionQueryOptions } from '@/modules/organizations/session.query'

export const Route = createFileRoute('/_auth/login')({
  validateSearch: (search: Record<string, unknown>) => ({ redirect: safeRedirect(search.redirect) }),
  beforeLoad: async ({ context, search }) => {
    if (await context.queryClient.fetchQuery(sessionQueryOptions())) throw redirect({ href: search.redirect })
  },
  component: Page,
})
function Page() {
  const search = Route.useSearch()
  return <Login redirectTo={search.redirect} />
}
