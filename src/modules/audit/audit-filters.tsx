import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { Toolbar } from '@/components/ui/toolbar'
import { ToolbarButton } from '@/components/ui/toolbar-button'
import { actorLabel } from './actor-label'
import { auditCategories } from './audit-categories'
import { auditCategoryDisplay } from './audit-category-display'
import type { AuditFilter } from './audit-filter'
import { auditEntries } from './audit-entries'
import { AuditFilterTrigger } from './blocks/audit-filter-trigger'

const categories = [
  { value: '', label: 'All activity' },
  ...auditCategories.map((category) => ({ value: category, label: auditCategoryDisplay[category].label })),
]

// Narrows the audit log to one category and one person or key.
export function AuditFilters({
  filter,
  onChange,
}: {
  filter: AuditFilter
  onChange: (filter: AuditFilter) => void
}) {
  const people = [
    { value: '', label: 'Everyone' },
    ...auditEntries.useActors().map((actor) => ({
      value: actor.type === 'system' ? actor.type : actor.id,
      label: actorLabel(actor),
    })),
  ]
  return (
    <Toolbar aria-label="Audit filters">
      <Select
        items={categories}
        value={filter.category ?? ''}
        onValueChange={(value) =>
          onChange({ ...filter, category: auditCategories.find((category) => category === value) })
        }
      >
        <ToolbarButton render={<AuditFilterTrigger aria-label="Category" />}>
          <SelectValue />
        </ToolbarButton>
        <SelectContent>
          {categories.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        items={people}
        value={filter.actor ?? ''}
        onValueChange={(value) =>
          onChange({
            ...filter,
            actor: people.find((option) => option.value === value)?.value || undefined,
          })
        }
      >
        <ToolbarButton render={<AuditFilterTrigger aria-label="Person or key" />}>
          <SelectValue />
        </ToolbarButton>
        <SelectContent>
          {people.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Toolbar>
  )
}
