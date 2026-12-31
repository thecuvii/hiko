import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Badge } from '@/components/ui/badge'
import { List } from '@/components/ui/list'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { MemberRoleTrigger } from './member-role-trigger'

const options = [
  { value: 'admin', label: 'Admin', description: 'Manages links, domains, members, API keys and settings.' },
  { value: 'editor', label: 'Editor', description: 'Creates and edits links. Views everything else.' },
  { value: 'viewer', label: 'Viewer', description: 'Views links, domains and analytics.' },
]

// Member rows in the settings column.
export default function MemberRoleTriggerPreview() {
  const [role, setRole] = useState('editor')
  return (
    <List aria-label="People" xstyle={styles.list}>
      <ListItem>
        <ListItemContent>
          <ListItemTitle>Grace Hopper</ListItemTitle>
        </ListItemContent>
        <ListItemActions>
          <Select items={options} value={role} onValueChange={(next) => setRole(next ?? 'editor')}>
            <MemberRoleTrigger aria-label="grace@example.com role">
              <SelectValue />
            </MemberRoleTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value} description={option.description}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </ListItemActions>
      </ListItem>
      <ListItem>
        <ListItemContent>
          <ListItemTitle>Ada Lovelace</ListItemTitle>
        </ListItemContent>
        <ListItemActions>
          <Badge>Owner</Badge>
        </ListItemActions>
      </ListItem>
    </List>
  )
}

const styles = stylex.create({
  list: { maxWidth: 720 },
})
