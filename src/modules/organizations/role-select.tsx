import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { MemberRoleTrigger } from './blocks/member-role-trigger'
import type { Role } from './permissions'
import { roleOptions } from './role-options'

// A field fills its form; a member row keeps the role among its actions.
const triggers = { field: SelectTrigger, member: MemberRoleTrigger }

// Picks one of the given roles; each option explains itself in the list.
export function RoleSelect<R extends Role>({
  roles,
  value,
  onValueChange,
  disabled,
  placement = 'field',
  'aria-label': ariaLabel,
}: {
  roles: readonly R[]
  value: R
  onValueChange: (role: R) => void
  disabled?: boolean
  placement?: keyof typeof triggers
  'aria-label'?: string
}) {
  const options = roleOptions(roles)
  const Trigger = triggers[placement]
  return (
    <Select
      items={options}
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        const option = options.find((item) => item.value === next)
        if (option) onValueChange(option.value)
      }}
    >
      <Trigger aria-label={ariaLabel}>
        <SelectValue />
      </Trigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} description={option.description}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
