import { updateUtmParameter } from '@/modules/utm-templates/update-utm-parameter'
import type { UtmField } from '@/modules/utm-templates/utm-fields'
import { utmFields } from '@/modules/utm-templates/utm-fields'
import { validDestination } from './valid-destination'

// The destination with suggested UTM values in the parameters it leaves empty; set ones are kept.
// The fills are listed as "source=newsletter"; none when every suggested value is already set.
export const fillEmptyUtm = (destination: string, utm: Partial<Record<UtmField, string>>) => {
  const trimmed = destination.trim()
  if (!validDestination(trimmed)) return { destination, fills: [] }
  const params = new URL(trimmed).searchParams
  const fills = utmFields.flatMap(({ name }) => {
    const value = utm[name]
    return value && !params.get(`utm_${name}`) ? [{ name, value }] : []
  })
  return {
    destination: fills.reduce(
      (current, { name, value }) => updateUtmParameter(current, name, value),
      trimmed,
    ),
    fills: fills.map(({ name, value }) => `${name}=${value}`),
  }
}
