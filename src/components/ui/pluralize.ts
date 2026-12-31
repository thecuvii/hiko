import { formatNumber } from './format-number'

// "1 link", "3 links"; pass the plural for irregular nouns.
export const pluralize = (count: number, one: string, many = `${one}s`) =>
  `${formatNumber(count)} ${count === 1 ? one : many}`
