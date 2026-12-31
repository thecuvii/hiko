import { useState } from 'react'
import type { DashboardLayout } from '@/components/layout/dashboard-layout'
import { parseDashboardLayout } from '@/components/layout/parse-dashboard-layout'
import { session } from '@/modules/auth/session'
import { organizations } from '@/modules/organizations/organizations'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { homeClassicLayout } from './home-classic-layout'
import { homeGridCookie } from './home-grid-cookie'
import { readHomeGridCookie } from './read-home-grid-cookie'

const yearSeconds = 60 * 60 * 24 * 365

// A person's layout of Home in one organization: which widgets sit in which rows, how big the rows and the
// widgets in them are, and each widget's settings. It starts as the classic layout and lives in a cookie on the
// organization's pages, belonging to the person who saved it; a layout that no longer holds the widgets shown
// falls back to the classic one.
export function useHomeGridLayout() {
  const organizationId = useOrganizationId()
  const userId = session.useUser()?.id
  const preset = homeClassicLayout(organizations.useCan('analytics:read'))
  const [saved, setSaved] = useState(() => read(userId, preset))
  const store = (next: DashboardLayout | null) => {
    setSaved(next)
    write(organizationId, userId, next)
  }
  return {
    layout: saved ?? preset,
    customized: saved !== null,
    change: (layout: DashboardLayout) => store(layout),
    reset: () => store(null),
  }
}

function read(userId: string | undefined, preset: DashboardLayout) {
  if (!userId) return null
  try {
    const raw = readHomeGridCookie()
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object' || !('user' in value) || value.user !== userId) return null
    return parseDashboardLayout(
      value,
      preset.rows.flatMap((row) => row.widgets.map((widget) => widget.id)),
    )
  } catch {
    // A damaged cookie only costs the layout.
    return null
  }
}

function write(organizationId: string, userId: string | undefined, layout: DashboardLayout | null) {
  const path = `/org/${encodeURIComponent(organizationId)}`
  if (!layout || !userId) {
    document.cookie = `${homeGridCookie}=; Path=${path}; SameSite=Lax; Max-Age=0`
    return
  }
  const value = encodeURIComponent(JSON.stringify({ user: userId, ...layout }))
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${homeGridCookie}=${value}; Path=${path}; SameSite=Lax; Max-Age=${yearSeconds}${secure}`
}
