import { useState, type ReactNode } from 'react'
import { AppShell } from '@/components/layout/app-shell'
import { WorkspaceDataBanner } from '@/modules/organizations/blocks/workspace-data-banner'
import { ExampleDataBanner } from './example-data-banner'
import { organizations } from './organizations'

// Optional workspace metadata can recover independently of the current page. A failed first sync owns a
// banner slot until the person dismisses it or leaves this organization; recovery never changes shell rows.
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const data = organizations.useWorkspaceData()
  const [retained, setRetained] = useState(false)
  if (data.failed && !retained) setRetained(true)
  const banner = data.hasExamples ? (
    <ExampleDataBanner retained={retained} />
  ) : retained ? (
    <WorkspaceDataBanner
      available={data.available}
      pending={data.pending}
      onRetry={data.retry}
      onDismiss={() => setRetained(false)}
    />
  ) : undefined
  return <AppShell banner={banner}>{children}</AppShell>
}
