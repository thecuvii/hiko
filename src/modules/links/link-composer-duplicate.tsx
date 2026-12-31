import { Dialog } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { Skeleton } from '@/components/ui/skeleton'
import { LinkComposerContent } from './blocks/link-composer-content'
import { duplicateDraft } from './duplicate-draft'
import { LinkComposerForm } from './link-composer-form'
import { links } from './links'
import { useFocusReturn } from './use-focus-return'

// The composer started from an existing link, once that link is loaded. Focus returns to whatever opened
// it, even though the loading dialog gives way to the form's.
export function LinkComposerDuplicate({ id, onClose }: { id: string; onClose: () => void }) {
  const source = links.useOne(id)
  const address = links.useAddress(id)
  const finalFocus = useFocusReturn()
  if (!source || !address)
    return (
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) onClose()
        }}
      >
        <LinkComposerContent finalFocus={finalFocus}>
          <DialogHeader>
            <DialogTitle>Duplicate link</DialogTitle>
            <Skeleton width="60%" />
          </DialogHeader>
        </LinkComposerContent>
      </Dialog>
    )
  return (
    <LinkComposerForm
      initial={duplicateDraft(source)}
      duplicateOf={address.label}
      finalFocus={finalFocus}
      onClose={onClose}
    />
  )
}
