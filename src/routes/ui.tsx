import { createFileRoute, notFound, Outlet } from '@tanstack/react-router'

// Every component and block with sample data; development builds only.
export const Route = createFileRoute('/ui')({
  ssr: false,
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound()
  },
  component: Outlet,
})
