import { csvColumns } from './csv-columns'
import type { ImportMapping } from './import-mapping'
import type { ImportSource } from './read-link-file'

// Turns file records into rows for the import endpoint, which validates each one. Text is parsed the way an
// export writes it; typed JSON values pass through. A domain, when given, fills rows of a file without one.
export const mapImportRows = (
  source: ImportSource,
  mapping: ImportMapping,
  domain: { hostname: string; basePath: string } | null,
) =>
  source.records.map((record) => {
    const row: Record<string, unknown> = domain
      ? { hostname: domain.hostname, basePath: domain.basePath }
      : {}
    for (const [column, header] of Object.entries(mapping)) {
      const field = csvColumns.find((candidate) => candidate.header === header)
      const value = record[column]
      if (!field || value === undefined || value === null) continue
      Object.assign(
        row,
        typeof value === 'string'
          ? // Passwords keep their exact spaces.
            field.parse(field.header === 'password' ? value : value.trim())
          : { [field.key]: value },
      )
    }
    return row
  })
