import { useState } from 'react'
import { AddIcon } from '@/components/icons/add-icon'
import { Combobox } from '@/components/ui/combobox'
import { ComboboxChip } from '@/components/ui/combobox-chip'
import { ComboboxChipRemove } from '@/components/ui/combobox-chip-remove'
import { ComboboxChips } from '@/components/ui/combobox-chips'
import { ComboboxContent } from '@/components/ui/combobox-content'
import { ComboboxEmpty } from '@/components/ui/combobox-empty'
import { ComboboxInput } from '@/components/ui/combobox-input'
import { ComboboxItem } from '@/components/ui/combobox-item'
import { ComboboxList } from '@/components/ui/combobox-list'
import { links } from './links'
import { normalizeTags } from './normalize-tags'

// Type a tag and press Enter or comma, or pick one already in use.
export function LinkTagPicker({
  value,
  onChange,
  id,
  describedBy,
}: {
  value: string[]
  onChange: (tags: string[]) => void
  id?: string
  // The id of a note about the tags, such as where they came from.
  describedBy?: string
}) {
  const { tags } = links.useFacets()
  const [draft, setDraft] = useState('')
  const commit = (chosen: string[]) => {
    const next = normalizeTags(chosen).slice(0, 20)
    if (next.join() !== value.join()) onChange(next)
    setDraft('')
  }
  const add = (raw: string[]) => commit([...value, ...raw])
  const [query = ''] = normalizeTags([draft])
  const suggestions = tags
    .map((item) => item.tag)
    .filter((tag) => !value.includes(tag) && tag.includes(query))
  const creatable = query && !value.includes(query) && !suggestions.includes(query)
  const items = (creatable ? [query, ...suggestions] : suggestions).slice(0, 8)
  return (
    <Combobox
      multiple
      items={items}
      filter={null}
      autoHighlight
      value={value}
      onValueChange={commit}
      inputValue={draft}
      onInputValueChange={(next) => (next.includes(',') ? add(next.split(',')) : setDraft(next))}
      // Leaving the field keeps a typed tag; Escape discards it.
      onOpenChange={(open, { reason }) => {
        if (!open && query && (reason === 'outside-press' || reason === 'focus-out')) add([draft])
      }}
    >
      <ComboboxChips>
        {value.map((tag) => (
          <ComboboxChip key={tag} aria-label={tag}>
            {tag}
            <ComboboxChipRemove aria-label={`Remove ${tag}`} />
          </ComboboxChip>
        ))}
        <ComboboxInput
          id={id}
          aria-describedby={describedBy}
          placeholder={value.length ? 'Add another tag' : 'marketing, launch'}
          maxLength={32}
        />
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxEmpty>Type a tag and press Enter</ComboboxEmpty>
        <ComboboxList>
          {(tag: string) =>
            creatable && tag === query ? (
              <ComboboxItem key={tag} value={tag} icon={<AddIcon />}>
                Create “{tag}”
              </ComboboxItem>
            ) : (
              <ComboboxItem key={tag} value={tag}>
                {tag}
              </ComboboxItem>
            )
          }
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
