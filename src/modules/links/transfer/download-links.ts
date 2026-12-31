import { downloadCsv } from '@/components/ui/download-csv'
import { downloadFile } from '@/components/ui/download-file'
import type { LinkRowData } from './link-row-data'
import { linksToCsv } from './links-to-csv'

// Saves links as a CSV or JSON file that import reads back.
export const downloadLinks = (rows: LinkRowData[], format: 'csv' | 'json') =>
  format === 'csv'
    ? downloadCsv('hiko-links.csv', linksToCsv(rows))
    : downloadFile(
        'hiko-links.json',
        JSON.stringify({ exportedAt: new Date().toISOString(), links: rows }, null, 2),
      )
