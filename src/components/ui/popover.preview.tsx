import * as stylex from '@stylexjs/stylex'
import { FilterIcon } from '@/components/icons/filter-icon'
import { useState } from 'react'
import { space } from '@/styles/tokens.stylex'
import { Badge } from './badge'
import { Button } from './button'
import { Label } from './label'
import { Popover } from './popover'
import { PopoverContent } from './popover-content'
import { PopoverTrigger } from './popover-trigger'
import { Radio } from './radio'
import { RadioGroup } from './radio-group'

const statuses = [
  { value: 'all', label: 'Not archived' },
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
  { value: 'archived', label: 'Archived' },
]

export default function PopoverPreview() {
  const [status, setStatus] = useState('active')
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>
        <FilterIcon />
        Filters
        <Badge tone="primary">1</Badge>
      </PopoverTrigger>
      <PopoverContent align="start" xstyle={styles.content}>
        <RadioGroup aria-label="Status" value={status} onValueChange={setStatus}>
          {statuses.map((option) => (
            <Label key={option.value}>
              <Radio value={option.value} />
              {option.label}
            </Label>
          ))}
        </RadioGroup>
      </PopoverContent>
    </Popover>
  )
}

// Unlike menu items, free content brings its own padding.
const styles = stylex.create({
  content: { width: 220, padding: space.md },
})
