import * as stylex from '@stylexjs/stylex'
import { useState } from 'react'
import { Field } from './field'
import { FieldLabel } from './field-label'
import { Select } from './select'
import { SelectContent } from './select-content'
import { SelectItem } from './select-item'
import { SelectTrigger } from './select-trigger'
import { SelectValue } from './select-value'

const sorts = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'slug', label: 'Short code A–Z' },
]

const roles = [
  { value: 'viewer', label: 'Viewer', description: 'Sees links, domains and analytics.' },
  { value: 'editor', label: 'Editor', description: 'Also creates and changes links.' },
]

export default function SelectPreview() {
  const [sort, setSort] = useState('newest')
  const [role, setRole] = useState('viewer')
  return (
    <div {...stylex.props(styles.specimens)}>
      <Select
        items={sorts}
        value={sort}
        onValueChange={(next) => {
          if (next) setSort(next)
        }}
      >
        <SelectTrigger aria-label="Sort links">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {sorts.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Field>
        <FieldLabel nativeLabel={false}>Role</FieldLabel>
        <Select
          items={roles}
          value={role}
          onValueChange={(next) => {
            if (next) setRole(next)
          }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {roles.map((item) => (
              <SelectItem key={item.value} value={item.value} description={item.description}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Select items={sorts} value="newest" disabled>
        <SelectTrigger aria-label="Disabled">
          <SelectValue />
        </SelectTrigger>
      </Select>
    </div>
  )
}

// Shown at the width it takes in the app.
const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 412 },
})
