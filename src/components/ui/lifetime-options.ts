import { pluralize } from './pluralize'

// Expiry choices as select options; 0 means never.
export const lifetimeOptions = (days: readonly number[]) =>
  days.map((value) => ({
    value,
    label: value === 0 ? 'Never' : value === 365 ? '1 year' : pluralize(value, 'day'),
  }))
