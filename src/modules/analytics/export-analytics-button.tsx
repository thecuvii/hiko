import { DownloadIcon } from '@/components/icons/download-icon'
import { Button } from '@/components/ui/button'
import { downloadCsv } from '@/components/ui/download-csv'
import { analytics } from './analytics'
import type { AnalyticsSelection } from './analytics.schema'

// Downloads the report's series. It holds its place while the first numbers load, so the tools beside it
// never shift, and leaves only when analytics is not set up.
export function ExportAnalyticsButton({ selection }: { selection: AnalyticsSelection }) {
  const { data, isPending, isUpdating, error } = analytics.useSummary(selection)
  if (!isPending && !data?.available) return null
  return (
    <Button
      disabled={!data || isUpdating || !!error}
      onClick={() => {
        if (!data) return
        downloadCsv('hiko-analytics.csv', [
          [data.bucket === 'hour' ? 'hour' : 'day', 'clicks', 'unique_visitors'],
          ...data.series.map((row) => [row.bucket, row.visits, row.visitors]),
        ])
      }}
    >
      <DownloadIcon />
      Export CSV
    </Button>
  )
}
