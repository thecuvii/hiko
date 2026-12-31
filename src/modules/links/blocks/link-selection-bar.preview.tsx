import { ArchiveIcon } from '@/components/icons/archive-icon'
import { CloseIcon } from '@/components/icons/close-icon'
import { DownloadIcon } from '@/components/icons/download-icon'
import { TagIcon } from '@/components/icons/tag-icon'
import { UntagIcon } from '@/components/icons/untag-icon'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { Popover } from '@/components/ui/popover'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { Text } from '@/components/ui/text'
import { ToolbarButton } from '@/components/ui/toolbar-button'
import { LinkSelectionBar } from './link-selection-bar'
import { LinkSelectionBarCount } from './link-selection-bar-count'
import { LinkSelectionBarHint } from './link-selection-bar-hint'
import { LinkSelectionBarPanel } from './link-selection-bar-panel'

// The bar floats at the bottom of the viewport, as it does over the Links page; arrow keys move between its
// actions. Tag opens a LinkSelectionBarPanel that shows the impact before applying.
export default function LinkSelectionBarPreview() {
  return (
    <LinkSelectionBar aria-label="Selected links">
      <LinkSelectionBarCount>3 selected</LinkSelectionBarCount>
      <ToolbarButton render={<Button size="sm" />}>
        <ArchiveIcon />
        Archive
      </ToolbarButton>
      <Popover>
        <PopoverTrigger render={<ToolbarButton render={<Button size="sm" />} />}>
          <TagIcon />
          Tag
        </PopoverTrigger>
        <LinkSelectionBarPanel align="center">
          <Field>
            <FieldLabel>Add tags</FieldLabel>
            <Input defaultValue="launch" />
          </Field>
          <Text size="sm">2 links will get “launch”; 1 already has it. You can undo it.</Text>
          <Button size="sm" variant="primary">
            Add tags
          </Button>
        </LinkSelectionBarPanel>
      </Popover>
      <ToolbarButton render={<Button size="sm" />}>
        <UntagIcon />
        Untag
      </ToolbarButton>
      <ToolbarButton render={<Button size="sm" />}>
        <DownloadIcon />
        Export
      </ToolbarButton>
      <LinkSelectionBarHint>⌘K uses selection</LinkSelectionBarHint>
      <ToolbarButton render={<Button size="icon-sm" variant="ghost" />} aria-label="Clear selection">
        <CloseIcon />
      </ToolbarButton>
    </LinkSelectionBar>
  )
}
