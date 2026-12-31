import { downloadFile } from './download-file'
import { toCsv } from './to-csv'

export const downloadCsv = (name: string, rows: ReadonlyArray<ReadonlyArray<unknown>>) =>
  downloadFile(name, toCsv(rows), 'text/csv;charset=utf-8')
