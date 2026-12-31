import { ArchiveIcon } from '@/components/icons/archive-icon'
import { EditIcon } from '@/components/icons/edit-icon'
import { ExpiryIcon } from '@/components/icons/expiry-icon'
import { TagIcon } from '@/components/icons/tag-icon'
import { UntagIcon } from '@/components/icons/untag-icon'
import { Button } from '@/components/ui/button'
import { CommandBody } from '@/components/ui/command-body'
import { CommandContext } from '@/components/ui/command-context'
import { CommandFooter } from '@/components/ui/command-footer'
import { CommandFooterNote } from '@/components/ui/command-footer-note'
import { CommandHeader } from '@/components/ui/command-header'
import { CommandShortcut } from '@/components/ui/command-shortcut'
import { CommandTitle } from '@/components/ui/command-title'
import { pluralize } from '@/components/ui/pluralize'
import type { CommandChoiceStep, LinkCommand } from './command-step'
import { CommandWillChange } from './command-will-change'
import { expiryLabel } from './expiry-label'
import { useCommandPalette } from './use-command-palette'
import { useLinkCommandReview } from './use-link-command-review'

const describe = (command: LinkCommand, count: string) =>
  command.action === 'archive'
    ? { icon: <ArchiveIcon />, title: `Archive ${count}` }
    : command.action === 'tag'
      ? { icon: <TagIcon />, title: `Add tag “${command.tag}” to ${count}` }
      : command.action === 'untag'
        ? { icon: <UntagIcon />, title: `Remove tag “${command.tag}” from ${count}` }
        : command.action === 'edit'
          ? { icon: <EditIcon />, title: `Change ${count}` }
          : {
              icon: <ExpiryIcon />,
              title:
                command.expiresAt === null
                  ? `Clear the expiry of ${count}`
                  : `Expire ${count} at ${expiryLabel(command.expiresAt)}`,
            }

// A chosen command awaiting Apply: each link that changes, before and after, and nothing written until Apply.
export function CommandReview({
  command,
  back,
  ids,
  context,
}: {
  command: LinkCommand
  back: CommandChoiceStep
  ids: string[]
  context: string
}) {
  const palette = useCommandPalette()
  const review = useLinkCommandReview(command, ids)
  const { icon, title } = describe(command, pluralize(review.count, 'link'))
  return (
    <>
      <CommandHeader icon={icon}>
        <CommandTitle>{title}</CommandTitle>
        <CommandContext>context: {context}</CommandContext>
      </CommandHeader>
      <CommandBody>
        <CommandWillChange changed={review.changed} />
      </CommandBody>
      <CommandFooter>
        <CommandFooterNote>{review.note}</CommandFooterNote>
        <Button size="sm" autoFocus={!review.changed.length} onClick={() => palette.go(back)}>
          Back
        </Button>
        <Button
          size="sm"
          variant="primary"
          autoFocus
          disabled={!review.changed.length}
          onClick={() => {
            review.apply()
            palette.hide()
          }}
        >
          Apply
          <CommandShortcut>⏎</CommandShortcut>
        </Button>
      </CommandFooter>
    </>
  )
}
