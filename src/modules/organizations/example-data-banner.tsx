import { useState } from 'react'
import { ExampleDataIcon } from '@/components/icons/example-data-icon'
import { AppShellBanner } from '@/components/layout/app-shell-banner'
import { AppShellBannerAction } from '@/components/layout/app-shell-banner-action'
import { AppShellBannerMessage } from '@/components/layout/app-shell-banner-message'
import { Button } from '@/components/ui/button'
import { organizations } from './organizations'
import { RemoveExamplesDialog } from './remove-examples-dialog'

// Pinned over every page while the workspace still holds its starting examples; removing them is offered
// only to editors.
export function ExampleDataBanner({ retained = false }: { retained?: boolean }) {
  const canEditDomains = organizations.useCan('domains:write')
  const canEditLinks = organizations.useCan('links:write')
  const [removing, setRemoving] = useState(false)
  return (
    <AppShellBanner aria-label="Example data" retained={retained}>
      <ExampleDataIcon />
      <AppShellBannerMessage retained={retained}>
        This workspace includes example data. Example links never redirect, and their clicks are simulated.
      </AppShellBannerMessage>
      {canEditDomains && canEditLinks && (
        <AppShellBannerAction>
          <Button size="sm" onClick={() => setRemoving(true)}>
            Remove example data
          </Button>
        </AppShellBannerAction>
      )}
      {removing && <RemoveExamplesDialog onClose={() => setRemoving(false)} />}
    </AppShellBanner>
  )
}
