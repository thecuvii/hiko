import { useState } from 'react'
import { DeleteIcon } from '@/components/icons/delete-icon'
import { Button } from '@/components/ui/button'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { organizations } from '@/modules/organizations/organizations'
import { DeleteUtmTemplateDialog } from './delete-utm-template-dialog'
import { EditUtmTemplateDialog } from './edit-utm-template-dialog'
import { utmFields } from './utm-fields'
import { utmTemplates } from './utm-templates'

// One template with the values it applies; people who manage templates can edit or delete it.
export function UtmTemplateListItem({ id }: { id: string }) {
  const template = utmTemplates.useOne(id)
  const canManage = organizations.useCan('organization:update')
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)
  const close = () => setDialog(null)
  if (!template) return null
  const summary = utmFields
    .flatMap(({ name, label }) => (template[name] ? `${label}: ${template[name]}` : []))
    .join(' · ')
  return (
    <ListItem>
      <ListItemContent>
        <ListItemTitle>{template.name}</ListItemTitle>
        {summary && <ListItemDescription>{summary}</ListItemDescription>}
      </ListItemContent>
      {canManage && (
        <ListItemActions>
          <Button size="sm" onClick={() => setDialog('edit')}>
            Edit
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={`Delete ${template.name}`}
            onClick={() => setDialog('delete')}
          >
            <DeleteIcon />
          </Button>
          {dialog === 'edit' && <EditUtmTemplateDialog id={id} onClose={close} />}
          {dialog === 'delete' && <DeleteUtmTemplateDialog id={id} onClose={close} />}
        </ListItemActions>
      )}
    </ListItem>
  )
}
