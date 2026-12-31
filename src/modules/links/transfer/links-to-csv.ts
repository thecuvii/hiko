import { csvColumns } from './csv-columns'
import type { LinkRowData } from './link-row-data'

export const linksToCsv = (rows: LinkRowData[]) => [
  csvColumns.map((column) => column.header),
  ...rows.map((row) => csvColumns.map((column) => column.get(row))),
]
