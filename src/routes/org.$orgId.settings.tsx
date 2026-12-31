import { createFileRoute } from '@tanstack/react-router'

// Sub-pages are listed in the sidebar under Settings and share its narrow column; each guards its own permission.
export const Route = createFileRoute('/org/$orgId/settings')({ staticData: { width: 'narrow' } })
