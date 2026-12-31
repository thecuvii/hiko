import * as stylex from '@stylexjs/stylex'
import { useState } from 'react'
import { Label } from './label'
import { Radio } from './radio'
import { RadioGroup } from './radio-group'

const options = [
  { value: 'all', label: 'Not archived' },
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
]

export default function RadioGroupPreview() {
  const [value, setValue] = useState('all')
  return (
    <div {...stylex.props(styles.frame)}>
      <RadioGroup aria-label="Status" value={value} onValueChange={setValue}>
        {options.map((option) => (
          <Label key={option.value}>
            <Radio value={option.value} />
            {option.label}
          </Label>
        ))}
      </RadioGroup>
    </div>
  )
}

// Shown at the width of a dialog's content, where it is used.
const styles = stylex.create({
  frame: { maxWidth: 412 },
})
