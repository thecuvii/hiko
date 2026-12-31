import { Card } from '@/components/ui/card'
import { ChartTable } from './chart-table'

const rows = [
  { key: 'JP', cells: ['Japan', '796', '41%'] },
  { key: 'US', cells: ['United States', '427', '22%'] },
  { key: 'DE', cells: ['Germany', '175', '9%'] },
]

export default function ChartTablePreview() {
  return (
    <Card>
      <ChartTable
        caption="Clicks by country"
        columns={[
          { label: 'Country' },
          { label: 'Clicks', numeric: true },
          { label: 'Share', numeric: true },
        ]}
        rows={rows}
      />
    </Card>
  )
}
