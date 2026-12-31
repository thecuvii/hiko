import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog-content'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { Tabs } from '@/components/ui/tabs'
import { TabsList } from '@/components/ui/tabs-list'
import { TabsPanel } from '@/components/ui/tabs-panel'
import { TabsTab } from '@/components/ui/tabs-tab'
import { InviteByEmailForm } from './invite-by-email-form'
import { InviteByLinkForm } from './invite-by-link-form'

// Two ways to invite, each a form that fills the dialog footer.
export function InviteMemberDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite people</DialogTitle>
          <DialogDescription>
            Invite someone by email, or share a link anyone can use to join.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="email">
          <TabsList>
            <TabsTab value="email">Email</TabsTab>
            <TabsTab value="link">Invite link</TabsTab>
          </TabsList>
          <TabsPanel value="email">
            <InviteByEmailForm onSent={() => onOpenChange(false)} />
          </TabsPanel>
          <TabsPanel value="link">
            <InviteByLinkForm />
          </TabsPanel>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
