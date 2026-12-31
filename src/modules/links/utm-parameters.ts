import { utmEntries } from './utm-entries'

// The UTM parameters a destination carries, as "source=newsletter"; none for an invalid URL.
export const utmParameters = (url: string) =>
  utmEntries(url).map(({ name, value }) => `${name.slice(4)}=${value}`)
