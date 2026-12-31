import { useMatches, useRouter } from '@tanstack/react-router'
import { createElement } from 'react'

// The current page's pending state, for a layout that holds its outlet back: its own skeleton, or the router's
// default.
export function RoutePending() {
  const router = useRouter()
  const pending = useMatches({
    select: (matches) => {
      const leaf = matches.at(-1)
      return (
        (leaf && router.routesById[leaf.routeId].options.pendingComponent) ??
        router.options.defaultPendingComponent
      )
    },
  })
  // Route and router options are defined once, so the component keeps its identity across renders.
  return pending ? createElement(pending) : null
}
