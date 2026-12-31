import { useState } from 'react'
import { TagIcon } from '@/components/icons/tag-icon'
import { UntagIcon } from '@/components/icons/untag-icon'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { pluralize } from '@/components/ui/pluralize'
import { Popover } from '@/components/ui/popover'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { Text } from '@/components/ui/text'
import { ToolbarButton } from '@/components/ui/toolbar-button'
import { LinkSelectionBarPanel } from './blocks/link-selection-bar-panel'
import { linkEditRequest } from './link-edit-request'
import { LinkTagPicker } from './link-tag-picker'
import { links } from './links'

const quoted = (tags: readonly string[]) => tags.map((tag) => `“${tag}”`).join(', ')

// Says which links a tag change touches before it is applied.
const impact = (mode: 'tag' | 'untag', tags: readonly string[], changed: number, total: number) => {
  if (!tags.length) return 'Choose tags to see which links change.'
  const them = tags.length === 1 ? 'it' : 'them'
  if (!changed)
    return mode === 'tag' ? `Every selected link already has ${them}.` : `No selected link has ${them}.`
  const rest = total - changed
  return mode === 'tag'
    ? `${pluralize(changed, 'link')} will get ${quoted(tags)}${rest ? `; ${rest} already ${rest === 1 ? 'has' : 'have'} ${them}` : ''}. You can undo it.`
    : `${pluralize(changed, 'link')} will lose ${quoted(tags)}${rest ? `; ${rest} ${rest === 1 ? "doesn't" : "don't"} have ${them}` : ''}. You can undo it.`
}

// Adds tags to, or removes them from, the selected links from a selection bar action. It shows how many links
// change before applying, writes only those, and the toast offers Undo; the selection stays for more actions.
export function TagLinksPopover({
  ids,
  mode,
  disabled,
}: {
  ids: string[]
  mode: 'tag' | 'untag'
  disabled: boolean
}) {
  const records = links.useMany(ids)
  const editing = links.useBulkEdit()
  const [open, setOpen] = useState(false)
  const [tags, setTags] = useState<string[]>([])
  const changed = linkEditRequest(records, [{ action: mode, tags }]).ids.length
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setTags([])
      }}
    >
      <PopoverTrigger render={<ToolbarButton disabled={disabled} render={<Button size="sm" />} />}>
        {mode === 'tag' ? <TagIcon /> : <UntagIcon />}
        {mode === 'tag' ? 'Tag' : 'Untag'}
      </PopoverTrigger>
      <LinkSelectionBarPanel align="center">
        <Field>
          <FieldLabel>{mode === 'tag' ? 'Add tags' : 'Remove tags'}</FieldLabel>
          <LinkTagPicker value={tags} onChange={setTags} />
        </Field>
        <Text size="sm" aria-live="polite">
          {impact(mode, tags, changed, records.length)}
        </Text>
        <Button
          size="sm"
          variant={mode === 'tag' ? 'primary' : 'danger'}
          disabled={!changed}
          onClick={() => {
            editing.edit(records, { action: mode, tags })
            setOpen(false)
            setTags([])
          }}
        >
          {mode === 'tag' ? 'Add tags' : 'Remove tags'}
        </Button>
      </LinkSelectionBarPanel>
    </Popover>
  )
}
