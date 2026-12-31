import { parseCsv } from './parse-csv'

// A file to import: its column names in file order and one record per row, keyed by column.
export type ImportSource = { name: string; columns: string[]; records: Array<Record<string, unknown>> }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

// Reads a CSV file, or a JSON list of links such as a Hiko export, before columns are mapped to fields.
export const readLinkFile = async (file: File): Promise<ImportSource> => {
  if (file.size > 25_000_000) throw new Error('Choose a file smaller than 25 MB.')
  const text = await file.text()
  if (
    file.name.toLowerCase().endsWith('.json') ||
    text.trimStart().startsWith('{') ||
    text.trimStart().startsWith('[')
  ) {
    const document: unknown = JSON.parse(text)
    const rows = Array.isArray(document)
      ? document
      : isRecord(document) && Array.isArray(document.links)
        ? document.links
        : null
    if (!rows) throw new Error('Choose a JSON file with a list of links.')
    const records = rows.map((row) => (isRecord(row) ? row : {}))
    return { name: file.name, columns: [...new Set(records.flatMap(Object.keys))], records }
  }
  const [header, ...lines] = parseCsv(text)
  const columns = (header ?? []).map((name) => name.trim())
  return {
    name: file.name,
    columns,
    records: lines.map((cells) =>
      Object.fromEntries(columns.map((column, index) => [column, cells[index] ?? ''])),
    ),
  }
}
