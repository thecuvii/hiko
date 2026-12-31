import { useRef, useState, type RefObject } from 'react'
import { Popover } from '@/components/ui/popover'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { organizations } from '@/modules/organizations/organizations'
import { DestinationUtmChip } from './blocks/destination-utm-chip'
import { LinkUtmParameterList } from './blocks/link-utm-parameter-list'
import { LinkUtmPopoverContent } from './blocks/link-utm-popover-content'
import type { LinkRecord } from './link.schema'
import { LinkUtmRowEditor } from './link-utm-row-editor'
import { links } from './links'

// A list row's UTM chip and the popover it opens: editors change the values right there and save them to the
// link, everyone else reads them. Unsaved values stay until saved, cancelled or dismissed with Escape.
export function LinkUtmPopover({
  link,
  entries,
  templates,
  fallbackFocus,
}: {
  link: LinkRecord
  entries: readonly { name: string; value: string }[]
  // The names of the saved templates the values match.
  templates: readonly string[]
  // Takes focus when a save removes every parameter, and the chip with them.
  fallbackFocus: RefObject<HTMLElement | null>
}) {
  const canWrite = organizations.useCan('links:write')
  const edit = links.useUtmEdit(link)
  const [open, setOpen] = useState(false)
  const chip = useRef<HTMLButtonElement>(null)
  // An edit in progress stays an edit, even if the link turns read-only meanwhile.
  const editing = edit.dirty || (canWrite && link.archivedAt === null)
  const close = () => {
    edit.discard()
    setOpen(false)
  }
  return (
    <Popover
      open={open}
      onOpenChange={(next, details) => {
        if (next) {
          setOpen(true)
          return
        }
        // Escape discards unsaved values; any other dismissal waits until there are none.
        if (edit.saving || (edit.dirty && details.reason !== 'escape-key')) details.cancel()
        else close()
      }}
    >
      <PopoverTrigger ref={chip} render={<DestinationUtmChip entries={entries} templates={templates} />} />
      <LinkUtmPopoverContent
        align="start"
        aria-label="UTM parameters"
        finalFocus={() => (chip.current?.isConnected ? true : fallbackFocus.current)}
      >
        {editing ? (
          <LinkUtmRowEditor edit={edit} onClose={close} />
        ) : (
          <LinkUtmParameterList templates={templates} entries={entries} />
        )}
      </LinkUtmPopoverContent>
    </Popover>
  )
}
