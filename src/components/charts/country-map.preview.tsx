import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ChartReadingCard } from './chart-reading-card'
import { formatShare } from './format-share'
import { LazyCountryMap } from './lazy-country-map'

const labels: Record<string, string> = {
  US: 'United States',
  JP: 'Japan',
  DE: 'Germany',
  FR: 'France',
  GB: 'United Kingdom',
  BR: 'Brazil',
  IN: 'India',
  AU: 'Australia',
  CA: 'Canada',
}
const featured = ['US', 'JP', 'DE'] as const
const clicks = [
  { country: 'US', visits: 820 },
  { country: 'JP', visits: 640 },
  { country: 'DE', visits: 310 },
  { country: 'FR', visits: 120 },
  { country: 'GB', visits: 96 },
  { country: 'BR', visits: 40 },
  { country: 'IN', visits: 22 },
  { country: 'AU', visits: 9 },
  { country: 'CA', visits: 2 },
]
const total = clicks.reduce((sum, row) => sum + row.visits, 0)

export default function CountryMapPreview() {
  const [preview, setPreview] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const readingCountry = preview ?? selected
  const active = readingCountry ?? hovered
  return (
    <Card xstyle={styles.card}>
      <div {...stylex.props(styles.frame)}>
        <LazyCountryMap
          clicks={clicks}
          activeCountries={active ? [active] : []}
          readingCountry={readingCountry}
          onCountryHover={setHovered}
          renderReading={(reading) => {
            const visits = reading ? clicks.find((row) => row.country === reading.country)?.visits : undefined
            return (
              <ChartReadingCard
                open={reading !== null && visits !== undefined}
                x={reading?.x ?? 0}
                y={reading?.y ?? 0}
                glide={reading?.glide ?? false}
                title={reading ? (labels[reading.country] ?? reading.country) : null}
                rows={
                  visits === undefined
                    ? []
                    : [{ key: 'clicks', label: 'Clicks', value: visits, aside: formatShare(visits, total) }]
                }
              />
            )
          }}
          fallback={null}
        />
      </div>
      <div {...stylex.props(styles.controls)} onPointerLeave={() => setPreview(null)}>
        {featured.map((country) => (
          <Button
            key={country}
            size="sm"
            variant={country === active ? 'secondary' : 'ghost'}
            aria-pressed={country === selected}
            onPointerEnter={() => setPreview(country)}
            onClick={() => setSelected(country === selected ? null : country)}
          >
            {labels[country]}
          </Button>
        ))}
      </div>
    </Card>
  )
}

const styles = stylex.create({
  card: { display: 'flex', flexDirection: 'column', gap: 16, width: 'fit-content' },
  // A Where card's map, at the land's own shape.
  frame: { width: 388, height: 190 },
  controls: { display: 'flex', gap: 8 },
})
