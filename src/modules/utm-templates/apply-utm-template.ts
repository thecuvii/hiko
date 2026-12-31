import { updateUtmParameter } from './update-utm-parameter'
import { utmFields, type UtmField } from './utm-fields'

// Sets all five parameters at once; blank template values remove existing ones.
export function applyUtmTemplate(destination: string, template: Record<UtmField, string>) {
  return utmFields.reduce((url, { name }) => updateUtmParameter(url, name, template[name]), destination)
}
