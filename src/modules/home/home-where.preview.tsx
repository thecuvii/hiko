import { DashboardWorkbench } from '@/modules/catalog/blocks/dashboard-workbench'
import { HomeWhereCard } from './home-where-card'
import { homeWidgets } from './home-widgets'
import type { trafficRanges } from './traffic-ranges'

type Range = (typeof trafficRanges)[number]['value']

// Every state the Where card branches on, named as the product says them. A week is the typical span; the
// other spans only change the select and the empty wording.
const groups = [
  {
    label: 'Data',
    states: [
      { value: 'typical', label: 'Typical week' },
      { value: 'one', label: 'One country' },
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

// Where Where is drawn: beside the movers in Home's classic layout, in a short row, at its minimum, and stacked on
// a phone.
const sizes = [
  { label: 'Classic', width: 556, height: 447 },
  { label: 'Short half row', width: 556, height: 280 },
  { label: 'Minimum', width: 300, height: 280 },
  { label: 'Phone', width: 358, height: 447 },
]

const spanStates: Record<Range, string> = { '24h': '24h', '3d': '3d', '7d': 'typical', '30d': '30d' }

const week = [
  { value: 'JP', label: 'Japan', visits: 796 },
  { value: 'US', label: 'United States', visits: 427 },
  { value: 'DE', label: 'Germany', visits: 175 },
  { value: 'FR', label: 'France', visits: 116 },
  { value: 'GB', label: 'United Kingdom', visits: 98 },
  { value: 'CA', label: 'Canada', visits: 74 },
  { value: 'NL', label: 'Netherlands', visits: 61 },
  { value: 'KR', label: 'South Korea', visits: 48 },
  { value: 'BR', label: 'Brazil', visits: 35 },
  { value: 'AU', label: 'Australia', visits: 27 },
]
// Countries past the summary's top ten that still had clicks, which the map shades too.
const tail = [
  { country: 'IN', visits: 21 },
  { country: 'MX', visits: 14 },
  { country: 'ES', visits: 11 },
  { country: 'SE', visits: 6 },
  { country: 'SG', visits: 3 },
  { country: 'ZA', visits: 1 },
]

const summary = (country: typeof week, visits: number) => ({
  data: { available: true, current: { visits }, breakdowns: { country } },
  isPending: false,
  error: null,
})

function fixture(state: string) {
  switch (state) {
    case 'one':
      return {
        summary: summary(
          week.slice(0, 1).map((row) => ({ ...row, visits: 7 })),
          7,
        ),
        clicks: [{ country: 'JP', visits: 7 }],
      }
    case 'none':
      return { summary: summary([], 0), clicks: [] }
    case 'loading':
      return { summary: { isPending: true, error: null }, clicks: [] }
    case 'error':
      return {
        summary: { isPending: false, error: new Error('Could not load clicks. Try again.') },
        clicks: [],
      }
    case 'unavailable':
      return {
        summary: {
          data: { available: false, current: { visits: 0 }, breakdowns: { country: [] } },
          isPending: false,
          error: null,
        },
        clicks: [],
      }
    default:
      return {
        summary: summary(week, 1940),
        clicks: [...week.map((row) => ({ country: row.value, visits: row.visits })), ...tail],
      }
  }
}

export default function HomeWherePreview() {
  const widget = homeWidgets.find((candidate) => candidate.id === 'where')
  if (!widget) return null
  return (
    <DashboardWorkbench
      widget={widget}
      groups={groups}
      sizes={sizes}
      render={(state, select) => {
        const range: Range = state === '24h' || state === '3d' || state === '30d' ? state : '7d'
        return (
          <HomeWhereCard
            range={range}
            onRangeChange={(next) => select(spanStates[next])}
            {...fixture(state)}
          />
        )
      }}
    />
  )
}
