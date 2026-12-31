import * as stylex from '@stylexjs/stylex'
import { content, space, text } from '@/styles/tokens.stylex'
import { AnalyticsDimensionIcon } from './analytics-dimension-icon'

const examples = [
  { dimension: 'country', value: 'US', label: 'United States' },
  { dimension: 'country', value: 'de', label: 'Germany · lowercase code' },
  { dimension: 'country', value: 'JP', label: 'Japan' },
  { dimension: 'country', value: 'JP', label: 'Nippon · same code, different display label' },
  { dimension: 'country', value: 'XX', label: 'Unknown country' },
  { dimension: 'continent', label: 'Continents' },
  { dimension: 'city', label: 'Cities' },
  { dimension: 'device', value: 'desktop', label: 'Desktop' },
  { dimension: 'device', value: 'mobile', label: 'Mobile' },
  { dimension: 'device', value: 'tablet', label: 'Tablet' },
  { dimension: 'device', value: 'tv', label: 'TV' },
  { dimension: 'device', value: 'unknown', label: 'Unknown device' },
  { dimension: 'browser', value: 'Chrome', label: 'Chrome' },
  { dimension: 'os', value: 'Windows', label: 'Windows' },
  { dimension: 'os', value: 'macOS', label: 'macOS' },
  { dimension: 'os', value: 'Android', label: 'Android' },
  { dimension: 'os', value: 'iOS', label: 'iOS' },
  { dimension: 'os', value: 'Ubuntu', label: 'Ubuntu' },
  { dimension: 'os', value: 'Chrome OS', label: 'Chrome OS' },
  { dimension: 'os', value: 'Other', label: 'Other OS' },
  { dimension: 'referrer', label: 'Referrer' },
  { dimension: 'linkId', label: 'Short link' },
  { dimension: 'destination', label: 'Destination' },
  { dimension: 'utmSource', label: 'UTM source' },
  { dimension: 'utmMedium', label: 'UTM medium' },
  { dimension: 'utmCampaign', label: 'UTM campaign' },
  { dimension: 'utmTerm', label: 'UTM term' },
  { dimension: 'utmContent', label: 'UTM content' },
] as const

export default function AnalyticsDimensionIconPreview() {
  return (
    <ul {...stylex.props(styles.grid)}>
      {examples.map((example) => (
        <li key={example.label} {...stylex.props(styles.example)}>
          <AnalyticsDimensionIcon
            dimension={example.dimension}
            value={'value' in example ? example.value : undefined}
          />
          <span>{example.label}</span>
        </li>
      ))}
    </ul>
  )
}

const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: space.md,
    margin: 0,
    padding: 0,
    listStyle: 'none',
  },
  example: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    color: content.secondary,
    fontSize: text.md,
    lineHeight: 1.5,
  },
})
