import * as stylex from '@stylexjs/stylex'
import { useState } from 'react'
import { Combobox } from './combobox'
import { ComboboxChip } from './combobox-chip'
import { ComboboxChipRemove } from './combobox-chip-remove'
import { ComboboxChips } from './combobox-chips'
import { ComboboxContent } from './combobox-content'
import { ComboboxEmpty } from './combobox-empty'
import { ComboboxInput } from './combobox-input'
import { ComboboxItem } from './combobox-item'
import { ComboboxList } from './combobox-list'
import { Field } from './field'
import { FieldLabel } from './field-label'

const tags = ['launch', 'newsletter', 'spring', 'events', 'partners']

export default function ComboboxPreview() {
  const [value, setValue] = useState(['launch', 'spring'])
  return (
    <div {...stylex.props(styles.frame)}>
      <Field>
        <FieldLabel>Tags</FieldLabel>
        <Combobox multiple items={tags} value={value} onValueChange={setValue}>
          <ComboboxChips>
            {value.map((tag) => (
              <ComboboxChip key={tag} aria-label={tag}>
                {tag}
                <ComboboxChipRemove aria-label={`Remove ${tag}`} />
              </ComboboxChip>
            ))}
            <ComboboxInput placeholder="Add another tag" />
          </ComboboxChips>
          <ComboboxContent>
            <ComboboxEmpty>No matching tags</ComboboxEmpty>
            <ComboboxList>
              {(tag: string) => (
                <ComboboxItem key={tag} value={tag}>
                  {tag}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Field>
    </div>
  )
}

// Shown at the width of a dialog's content, where it is used.
const styles = stylex.create({
  frame: { maxWidth: 412 },
})
