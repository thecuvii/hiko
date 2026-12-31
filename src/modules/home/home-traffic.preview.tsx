import { DashboardWorkbench } from '@/modules/catalog/blocks/dashboard-workbench'
import type { AnalyticsBucket } from '@/modules/analytics/analytics.schema'
import { HomeTrafficCard } from './home-traffic-card'
import { homeWidgets } from './home-widgets'
import { trafficRanges } from './traffic-ranges'

type Range = (typeof trafficRanges)[number]['value']
type Row = { bucket: string; visits: number; visitors: number }

// Every state the Traffic card branches on, named as the product says them. A week is the typical span; the
// other spans change how the chart buckets time.
const groups = [
  {
    label: 'Data',
    states: [
      { value: 'typical', label: 'Typical week' },
      { value: 'quiet', label: 'Below the change threshold' },
      { value: 'new', label: 'Nothing the span before' },
      { value: 'unretained', label: 'Span before not retained' },
      { value: 'none', label: 'No clicks' },
      { value: 'loading', label: 'Loading' },
      { value: 'error', label: 'Error' },
      { value: 'unavailable', label: 'Analytics not set up' },
    ],
  },
  {
    label: 'Span',
    states: [
      { value: '24h', label: 'Last 24 hours' },
      { value: '3d', label: 'Last 3 days' },
      { value: '30d', label: 'Last 30 days' },
    ],
  },
]

// Where Traffic is drawn: beside the latest clicks in Home's classic layout, in half a row, at its minimum, and stacked on a phone.
const sizes = [
  { label: 'Classic', width: 738, height: 727 },
  { label: 'Half a row', width: 556, height: 447 },
  { label: 'Minimum', width: 480, height: 360 },
  { label: 'Phone', width: 358, height: 727 },
]

const spanStates: Partial<Record<Range, string>> = { '24h': '24h', '3d': '3d', '7d': 'typical', '30d': '30d' }

export default function HomeTrafficPreview() {
  const widget = homeWidgets.find((candidate) => candidate.id === 'traffic')
  if (!widget) return null
  return (
    <DashboardWorkbench
      widget={widget}
      groups={groups}
      sizes={sizes}
      render={(state, select) => {
        const range: Range = state === '24h' || state === '3d' || state === '30d' ? state : '7d'
        return (
          <HomeTrafficCard
            range={range}
            onRangeChange={(next) => select(spanStates[next] ?? 'typical')}
            {...fixture(state, range)}
          />
        )
      }}
    />
  )
}

// The card's data as its hooks would return it in each state.
function fixture(state: string, range: Range) {
  const { series, bucket } = seriesFor(range)
  const before = series.map((row, index) => Math.round(row.visits * (1.12 + 0.1 * Math.sin(index * 1.3))))
  const loaded = (
    rows: Row[],
    previous: { visits: number; visitors: number } | null,
    previousSeries: number[] | null = previous ? before : null,
  ) => ({
    data: {
      available: true,
      bucket,
      series: rows,
      current: totals(rows),
      previous,
      previousSeries,
      breakdowns: {
        linkId: [{ label: 'go.northstar.example/launch', visits: Math.round(totals(rows).visits * 0.31) }],
      },
    },
    isPending: false,
    error: null,
  })
  const previousTotals = {
    visits: before.reduce((sum, value) => sum + value, 0),
    visitors: Math.round(before.reduce((sum, value) => sum + value, 0) * 0.3),
  }
  const typical = { summary: loaded(series, previousTotals) }
  switch (state) {
    case 'quiet': {
      const rows = series.map((row, index) => ({
        ...row,
        visits: index % 30 === 0 ? 1 : 0,
        visitors: index % 30 === 0 ? 1 : 0,
      }))
      return {
        summary: loaded(
          rows,
          { visits: 9, visitors: 6 },
          rows.map((_, index) => (index % 50 === 0 ? 1 : 0)),
        ),
      }
    }
    case 'new':
      return {
        summary: loaded(
          series,
          { visits: 0, visitors: 0 },
          series.map(() => 0),
        ),
      }
    case 'unretained':
      return { summary: loaded(series, null) }
    case 'none': {
      const rows = series.map((row) => ({ ...row, visits: 0, visitors: 0 }))
      return {
        summary: loaded(rows, { visits: 0, visitors: 0 }),
      }
    }
    case 'loading':
      return { summary: { isPending: true, error: null } }
    case 'error':
      return {
        summary: { isPending: false, error: new Error('Could not load traffic'), refetch: () => {} },
      }
    case 'unavailable':
      return {
        summary: { ...loaded(series, null), data: { ...loaded(series, null).data, available: false } },
      }
    default:
      return typical
  }
}

function totals(rows: Row[]) {
  return {
    visits: rows.reduce((sum, row) => sum + row.visits, 0),
    visitors: Math.round(rows.reduce((sum, row) => sum + row.visitors, 0) * 0.7),
  }
}

// Fictional spans in the buckets Traffic is given, with a rhythm: quiet nights and busy afternoons in hours, a
// quieter weekend in days, and a partial last bucket. Hourly spans end in today's afternoon.
function seriesFor(range: Range): { series: Row[]; bucket: AnalyticsBucket } {
  if (range === '7d' || range === '30d') {
    const length = range === '7d' ? 7 : 30
    const start = Date.UTC(2026, 9, 7) - (length - 1) * 86_400_000
    return {
      bucket: 'day',
      series: Array.from({ length }, (_, index) => {
        const at = new Date(start + index * 86_400_000)
        const weekend = at.getUTCDay() % 6 === 0
        const full = Math.round((weekend ? 120 : 260) + 60 * Math.sin(index * 1.7) + (index % 5) * 12)
        const visits = index === length - 1 ? Math.round(full * 0.62) : full
        return {
          bucket: at.toISOString().slice(0, 10),
          visits,
          visitors: Math.max(1, Math.round(visits * 0.45)),
        }
      }),
    }
  }
  const length = range === '24h' ? 24 : 72
  const start = Date.UTC(2026, 9, 7, 15) - length * 3_600_000
  return {
    bucket: 'hour',
    series: Array.from({ length }, (_, index) => {
      const at = new Date(start + index * 3_600_000)
      const hour = at.getUTCHours()
      const day = Math.floor(index / 24)
      const rhythm = 0.25 + Math.max(0, Math.sin(((hour - 7) / 24) * Math.PI * 2)) * 1.6
      const visits = Math.round(rhythm * (12 + 3 * Math.sin(day * 1.7) + (index % 7)))
      return {
        bucket: at.toISOString().slice(0, 13).replace('T', ' ') + ':00',
        visits,
        visitors: Math.max(1, Math.round(visits * 0.45)),
      }
    }),
  }
}
