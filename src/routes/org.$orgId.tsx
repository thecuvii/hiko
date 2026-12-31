import { createFileRoute, Outlet, redirect, useMatches } from '@tanstack/react-router'
import { lazy, Suspense, useState, type ReactNode } from 'react'
import { LiveAnalyticsFrame } from '@/modules/analytics/blocks/live-analytics-frame'
import type { Session } from '@/modules/organizations/session.query'
import { organizations } from '@/modules/organizations/organizations'
import { WorkspaceSidebar } from '@/modules/organizations/workspace-sidebar'
import { WorkspaceShell } from '@/modules/organizations/workspace-shell'
import { links } from '@/modules/links/links'
import { scopeLinkSelection } from '@/modules/links/scope-link-selection'
import { useCommandPalette } from '@/modules/command/use-command-palette'
import { useCommandShortcut } from '@/modules/command/use-command-shortcut'
import { Inbox } from '@/modules/notifications/inbox'
import { InboxPending } from '@/modules/notifications/inbox-pending'
import { AppShell } from '@/components/layout/app-shell'
import { AppShellMain } from '@/components/layout/app-shell-main'
import { PageFrame } from '@/components/layout/page-frame'
import { RoutePending } from '@/components/layout/route-pending'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { openOrganizationStore } from '@/modules/sync/open-organization-store'
import { disposeOtherOrganizationStores } from '@/modules/sync/dispose-other-organization-stores'

// Loaded the first time they open, so their code never holds back the shell.
const CommandPalette = lazy(() =>
  import('@/modules/command/command-palette').then((module) => ({ default: module.CommandPalette })),
)
const LinkComposer = lazy(() =>
  import('@/modules/links/link-composer').then((module) => ({ default: module.LinkComposer })),
)

export const Route = createFileRoute('/org/$orgId')({
  // The organization's data lives in the browser's store.
  ssr: false,
  beforeLoad: ({
    params,
    context,
    preload,
  }): { organization: NonNullable<Session>['organizations'][number] } => {
    const organization = context.session.organizations.find((item) => item.id === params.orgId)
    if (!organization) throw redirect({ to: '/' })
    // The shell renders while the first sync runs. Hovering another organization's link must not close the
    // open one.
    if (!preload) openOrganizationStore(context.queryClient, params.orgId, context.session.user.id)
    return { organization }
  },
  // Moving to another organization keeps the same route, so both hooks check which one is open.
  onEnter: ({ params }) => {
    if (!import.meta.env.SSR) {
      disposeOtherOrganizationStores(params.orgId)
      scopeLinkSelection(params.orgId)
    }
  },
  onStay: ({ params }) => {
    if (!import.meta.env.SSR) {
      disposeOtherOrganizationStores(params.orgId)
      scopeLinkSelection(params.orgId)
    }
  },
  component: Layout,
  pendingComponent: PendingLayout,
  // The layout replaces the pending frame as soon as the store opens, so hydration need not hold it.
  pendingMinMs: 0,
})

// The server draws this from the session before any script runs, so the frame is in place while the store
// opens; the page area shows the page's own pending state. Live's staticData is already on pending matches.
function PendingLayout() {
  const { orgId } = Route.useParams()
  const member = organizations.useAll().some((item) => item.id === orgId)
  const standalone = useMatches({
    select: (matches) => matches.some((match) => match.staticData.standalone),
  })
  if (standalone) return <LivePending />
  // Someone outside this organization is sent home before the frame would name it.
  if (!member) return <VisuallyHidden role="status">Loading workspace</VisuallyHidden>
  return (
    <AppShell>
      <WorkspaceSidebar inbox={<InboxPending />} />
      <WorkspaceMain>
        <RoutePending />
      </WorkspaceMain>
    </AppShell>
  )
}

function LivePending() {
  return (
    <LiveAnalyticsFrame bleed aria-busy={true}>
      <VisuallyHidden role="status">Loading live dashboard</VisuallyHidden>
    </LiveAnalyticsFrame>
  )
}

// Standalone pages (Live in its own window) skip workspace chrome; everything else keeps the shell.
function Layout() {
  const standalone = useMatches({
    select: (matches) => matches.some((match) => match.staticData.standalone),
  })
  if (standalone) return <Outlet />
  return <WorkspaceLayout />
}

function WorkspaceLayout() {
  const { orgId } = Route.useParams()
  return (
    <WorkspaceShell key={orgId}>
      <WorkspaceSidebar inbox={<Inbox />} />
      <WorkspaceMain>
        <Outlet />
      </WorkspaceMain>
      <WorkspaceDialogs />
    </WorkspaceShell>
  )
}

// The palette stays mounted once opened so it can animate closed; the composer has no closing state.
function WorkspaceDialogs() {
  useCommandShortcut()
  const paletteOpen = useCommandPalette().open
  const composing = links.useComposer().start !== null
  const [palette, setPalette] = useState(paletteOpen)
  if (paletteOpen && !palette) setPalette(true)
  return (
    <Suspense fallback={null}>
      {palette && <CommandPalette />}
      {composing && <LinkComposer />}
    </Suspense>
  )
}

// Sidebar and pages share one canvas; pages stack their sections in the main column.
function WorkspaceMain({ children }: { children: ReactNode }) {
  const width = useMatches({
    select: (matches) => matches.find((match) => match.staticData.width)?.staticData.width ?? 'full',
  })
  return (
    <AppShellMain width={width}>
      <PageFrame value>{children}</PageFrame>
    </AppShellMain>
  )
}
