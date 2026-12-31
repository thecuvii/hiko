import { DeleteIcon } from '@/components/icons/delete-icon'
import { IosIcon } from '@/components/icons/ios-icon'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { LinkNode } from './link-node'
import { LinkNodePanel } from './link-node-panel'
import { LinkNodePanelActions } from './link-node-panel-actions'

// A route node open in place for editing, with its fields and actions.
export default function LinkNodePreview() {
  return (
    <Card>
      <LinkNode icon={<IosIcon />} label="iOS" aria-expanded />
      <LinkNodePanel aria-label="iOS">
        <Field>
          <FieldLabel>iOS destination</FieldLabel>
          <Input type="url" defaultValue="https://apps.apple.com/app/example" />
          <FieldDescription>
            Device destinations take priority over country rules and the default destination.
          </FieldDescription>
        </Field>
        <LinkNodePanelActions>
          <Button variant="ghost">
            <DeleteIcon />
            Remove
          </Button>
          <Button>Done</Button>
        </LinkNodePanelActions>
      </LinkNodePanel>
    </Card>
  )
}
