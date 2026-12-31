import { createRouter as createTanStackRouter } from '@tanstack/react-router'
import { QueryClient } from '@tanstack/react-query'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import { createMutationCache } from '@/modules/api/create-mutation-cache'
import { followSessionChanges } from '@/modules/organizations/follow-session-changes'
import { routeTree } from './routeTree.gen'
import { RouteError } from '@/components/layout/route-error'
import { RouteMessage } from '@/components/layout/route-message'
import { VisuallyHidden } from '@/components/ui/visually-hidden'

export function getRouter() {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { queries: { retry: 1, staleTime: 15_000 } },
  })
  const router = createTanStackRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: () => <RouteMessage>Page not found.</RouteMessage>,
    // Unmatched paths render at the root, so layouts only render for routes whose guards ran.
    notFoundMode: 'root',
    // Pages draw their own fixed-layout skeletons; until one exists the canvas stays empty instead of a bare word.
    defaultPendingComponent: () => <VisuallyHidden role="status">Loading</VisuallyHidden>,
  })

  setupRouterSsrQueryIntegration({ router, queryClient, wrapQueryClient: false })
  if (!import.meta.env.SSR) followSessionChanges(queryClient, router)

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
  interface StaticDataRouteOption {
    // Settings pages read best in a capped column; every other page uses the full width.
    width?: 'narrow'
    // Live opens in its own window without workspace chrome.
    standalone?: boolean
  }
}
