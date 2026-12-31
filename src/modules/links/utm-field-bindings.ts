import { updateUtmParameter } from '@/modules/utm-templates/update-utm-parameter'
import { utmFields } from '@/modules/utm-templates/utm-fields'
import { validDestination } from './valid-destination'

// The five UTM inputs of a destination: what each shows and the edit it writes back. They are enabled only for
// a valid destination URL without surrounding whitespace.
export function utmFieldBindings(destination: string, onDestinationChange: (destination: string) => void) {
  const enabled = destination === destination.trim() && validDestination(destination)
  const url = enabled ? new URL(destination) : null
  return {
    enabled,
    fields: utmFields.map(({ name, label }) => ({
      name: `utm_${name}`,
      label,
      value: url?.searchParams.get(`utm_${name}`) ?? '',
      onChange: (value: string) => onDestinationChange(updateUtmParameter(destination, name, value)),
    })),
  }
}
