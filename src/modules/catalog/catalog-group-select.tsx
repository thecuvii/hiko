import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { CatalogSelectTrigger } from '@/modules/catalog/blocks/catalog-select-trigger'
import { catalogGroups } from './catalog-groups'

const groups = catalogGroups.map((group) => ({ value: group.id, label: group.title }))

// Which group the canvas shows, one at a time, so only that group's previews render.
export function CatalogGroupSelect({
  value,
  onValueChange,
}: {
  value: string
  onValueChange: (group: string) => void
}) {
  return (
    <Select
      items={groups}
      value={value}
      onValueChange={(next) => {
        const choice = groups.find((item) => item.value === next)
        if (choice) onValueChange(choice.value)
      }}
    >
      <CatalogSelectTrigger aria-label="Group">
        <SelectValue />
      </CatalogSelectTrigger>
      <SelectContent>
        {groups.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
