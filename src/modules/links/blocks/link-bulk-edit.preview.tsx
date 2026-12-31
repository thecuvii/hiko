import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { DialogTrigger } from '@/components/ui/dialog-trigger'
import { Text } from '@/components/ui/text'
import { LinkBulkEditContent } from './link-bulk-edit-content'
import { LinkBulkEditRow } from './link-bulk-edit-row'

export default function LinkBulkEditPreview() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Review bulk destinations</DialogTrigger>
      <LinkBulkEditContent>
        <DialogHeader>
          <DialogTitle>Review destination changes</DialogTitle>
        </DialogHeader>
        <Text>1 link will change · 1 unchanged · 0 invalid</Text>
        <LinkBulkEditRow
          address="go.example.com/launch"
          before="https://old.example.com/products?ref=partner&utm_source=email#details"
          after="https://new.example.com/products?ref=partner&utm_source=email#details"
          status="Will change"
        />
        <LinkBulkEditRow
          address="go.example.com/docs"
          before="https://docs.example.com/guide"
          after="https://docs.example.com/guide"
          status="No change"
        />
      </LinkBulkEditContent>
    </Dialog>
  )
}
