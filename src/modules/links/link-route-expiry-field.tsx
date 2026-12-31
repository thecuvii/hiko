import { useId } from 'react'
import { ExpiryIcon } from '@/components/icons/expiry-icon'
import { fromDateTimeLocal } from '@/components/ui/from-date-time-local'
import { Input } from '@/components/ui/input'
import { toDateTimeLocal } from '@/components/ui/to-date-time-local'
import { RouteInspectorField } from '@/modules/links/blocks/route-inspector-field'
import { RouteInspectorSection } from '@/modules/links/blocks/route-inspector-section'

export function LinkRouteExpiryField({
  value,
  onChange,
}: {
  value: number | null
  onChange: (value: number | null) => void
}) {
  const id = useId()
  return (
    <RouteInspectorSection title="Expiry">
      <RouteInspectorField
        label="Expires at"
        icon={<ExpiryIcon />}
        htmlFor={id}
        description="In your local time. Leave empty for a link that never expires."
      >
        <Input
          id={id}
          name="expires"
          type="datetime-local"
          value={toDateTimeLocal(value)}
          onValueChange={(next) => onChange(fromDateTimeLocal(next))}
        />
      </RouteInspectorField>
    </RouteInspectorSection>
  )
}
