import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogTrigger } from '@/components/ui/dialog-trigger'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { Field } from '@/components/ui/field'
import { FieldGroup } from '@/components/ui/field-group'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { LinkComposerAside } from './link-composer-aside'
import { LinkComposerColumns } from './link-composer-columns'
import { LinkComposerHeading } from './link-composer-heading'
import { LinkComposerContent } from './link-composer-content'
import { LinkStackFrame } from './link-stack-frame'
import { LinkStackPeek } from './link-stack-peek'
import { LinkStackSheet } from './link-stack-sheet'
import { LinkStackSheetBody } from './link-stack-sheet-body'
import { CommandShortcut } from '@/components/ui/command-shortcut'

// The composer's wide, bare dialog panel holding its stack: the link sheet in front, two sheets peeking behind.
export default function LinkComposerContentPreview() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Open composer</DialogTrigger>
      <LinkComposerContent>
        <LinkStackFrame>
          <LinkStackSheet
            pose="back"
            lifted={false}
            label="Show the route"
            onPromote={() => {}}
            onSettled={() => {}}
          >
            <DialogHeader>
              <LinkStackPeek>Route</LinkStackPeek>
            </DialogHeader>
          </LinkStackSheet>
          <LinkStackSheet pose="mid" lifted label="Show details" onPromote={() => {}} onSettled={() => {}}>
            <DialogHeader>
              <LinkStackPeek marked>Details</LinkStackPeek>
            </DialogHeader>
          </LinkStackSheet>
          <LinkStackSheet
            pose="front"
            lifted={false}
            label="Show the link"
            onPromote={() => {}}
            onSettled={() => {}}
          >
            <DialogHeader>
              <LinkStackPeek>Link</LinkStackPeek>
              <DialogTitle>New link</DialogTitle>
            </DialogHeader>
            <LinkStackSheetBody>
              <LinkComposerColumns>
                <FieldGroup>
                  <Field>
                    <FieldLabel>Destination</FieldLabel>
                    <Input type="url" defaultValue="https://www.example.com/pricing" />
                  </Field>
                </FieldGroup>
                <LinkComposerAside aria-label="Social card">
                  <LinkComposerHeading>Social card</LinkComposerHeading>
                  <Text size="sm">Bots get this card, people are redirected.</Text>
                </LinkComposerAside>
              </LinkComposerColumns>
            </LinkStackSheetBody>
            <DialogFooter>
              <DialogClose render={<Button />}>Cancel</DialogClose>
              <Button variant="primary">
                Create <CommandShortcut>⌘⏎</CommandShortcut>
              </Button>
            </DialogFooter>
          </LinkStackSheet>
        </LinkStackFrame>
      </LinkComposerContent>
    </Dialog>
  )
}
