import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { pluralize } from '@/components/ui/pluralize'
import { domains } from '@/modules/domains/domains'
import { DeleteOrganizationDialog } from './delete-organization-dialog'
import { organizations } from './organizations'

// Default organizations stay; only owners delete others after their connected domains are removed.
export function DeleteOrganizationItem() {
  const owner = organizations.useCan('organization:delete')
  const protectedDefault = organizations.useCurrent().defaultForUserId !== null
  const connected = domains.useAll().items.filter((domain) => domain.state !== 'example').length
  const [open, setOpen] = useState(false)
  if (!owner) return null
  return (
    <ListItem>
      <ListItemContent>
        <ListItemTitle>Delete organization</ListItemTitle>
        <ListItemDescription>
          {protectedDefault
            ? 'Default organizations cannot be deleted.'
            : connected
              ? `Delete its ${connected === 1 ? 'domain' : pluralize(connected, 'domain')} first.`
              : 'Permanently deletes its links, members, invitations, API keys and audit log.'}
        </ListItemDescription>
      </ListItemContent>
      <ListItemActions>
        <Button
          size="sm"
          variant="danger"
          disabled={protectedDefault || connected > 0}
          onClick={() => setOpen(true)}
        >
          Delete
        </Button>
        {open && !protectedDefault && <DeleteOrganizationDialog onClose={() => setOpen(false)} />}
      </ListItemActions>
    </ListItem>
  )
}
