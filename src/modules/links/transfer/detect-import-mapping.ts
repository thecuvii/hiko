import { csvColumns } from './csv-columns'
import type { ImportMapping } from './import-mapping'

const normalize = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '')

// Matches source columns to fields by export header, field key or a common alias, ignoring case and
// punctuation. Each field takes the first column that matches; the rest are ignored.
export const detectImportMapping = (columns: readonly string[]) => {
  const mapping: ImportMapping = {}
  for (const column of columns) {
    const name = normalize(column)
    const field = csvColumns.find(
      (candidate) =>
        !Object.values(mapping).includes(candidate.header) &&
        [candidate.header, candidate.key, ...candidate.aliases].some((known) => normalize(known) === name),
    )
    if (field) mapping[column] = field.header
  }
  return mapping
}
