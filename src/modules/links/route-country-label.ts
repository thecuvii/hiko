import { countryCodes } from './country-codes'

const knownCountries = new Set(countryCodes)

// Flags identify configured countries compactly; unknown codes stay readable without an invented flag.
export function routeCountryLabel(country: string) {
  const code = country.trim().toUpperCase()
  if (!knownCountries.has(code)) return code
  const flag = String.fromCodePoint(...Array.from(code, (letter) => 0x1f1e6 + letter.charCodeAt(0) - 65))
  return `${flag} ${code}`
}
