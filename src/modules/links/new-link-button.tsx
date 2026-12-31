import { AddIcon } from '@/components/icons/add-icon'
import { Button } from '@/components/ui/button'
import { domains } from '@/modules/domains/domains'
import { organizations } from '@/modules/organizations/organizations'
import { links } from './links'

export function NewLinkButton() {
  const canEdit = organizations.useCan('links:write')
  const ready = domains.useAll().items.some((domain) => domain.serving)
  const composer = links.useComposer()
  if (!canEdit) return null
  return (
    <Button variant="primary" disabled={!ready} onClick={() => composer.open()}>
      <AddIcon />
      New link
    </Button>
  )
}
