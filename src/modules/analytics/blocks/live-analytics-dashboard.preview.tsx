import { useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import * as stylex from '@stylexjs/stylex'
import linearIcon from '@/assets/site-icons/linear.svg?url'
import zolplayIcon from '@/assets/site-icons/zolplay.png?url'
import googleIcon from '@/components/ui/site-icon/preview-icons/google.png?url'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { notify } from '@/components/ui/notify'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { directReferrer } from '@/modules/analytics/referrer-host'
import { liveAnalyticsDefaultMinutes, liveAnalyticsPeriods } from '@/modules/analytics/live-analytics-period'
import type { LiveAnalyticsMinutes } from '@/modules/analytics/live-analytics-period'
import { content, space } from '@/styles/tokens.stylex'
import { LiveAnalyticsDashboard } from './live-analytics-dashboard'
import { LiveAnalyticsFrame } from './live-analytics-frame'
import { LiveAnalyticsIndicatorDebug } from './live-analytics-indicator-debug'
import type { LiveAnalyticsMapAppearance } from './live-analytics-map-appearance'
import { createLiveAnalyticsPreviewSnapshot } from './create-live-analytics-preview-snapshot'
import { createLiveAnalyticsIndicatorSnapshot } from './create-live-analytics-indicator-snapshot'

const variants = [
  { value: 'traffic', label: 'Traffic' },
  { value: 'history', label: 'History only' },
  { value: 'single', label: 'One click' },
  { value: 'sampled', label: 'Sampled' },
  { value: 'empty', label: 'Empty' },
  { value: 'loading', label: 'Loading' },
  { value: 'unavailable', label: 'Unavailable' },
  { value: 'failed', label: 'Update failed' },
  { value: 'waiting', label: 'Offline' },
  { value: 'stale', label: 'Stale' },
] as const
type Variant = (typeof variants)[number]['value']
type SnapshotVariant = Exclude<Variant, 'loading' | 'unavailable' | 'failed' | 'waiting' | 'stale'>

// Quiet, explicitly fictional observations. Whole-degree locations never imply precise click geography.
const places = {
  US: { lat: 38, lng: -122 },
  GB: { lat: 52, lng: 0 },
  SG: { lat: 1, lng: 104 },
  JP: { lat: 36, lng: 140 },
} as const
const links = {
  launch: 'go.example.com/launch',
  guide: 'go.example.com/guide',
  event: 'go.example.com/event',
} as const
// Bundled artwork exercises destination favicons; the event link demonstrates the missing-icon fallback.
const favicons = { launch: zolplayIcon, guide: linearIcon, event: null } as const

type Observation = {
  ageSeconds: number
  country: keyof typeof places
  link: keyof typeof links
  device: 'desktop' | 'mobile'
  referrer: string
}

const observations: readonly Observation[] = [
  { ageSeconds: 70 * 86_400, country: 'US', link: 'launch', device: 'desktop', referrer: directReferrer },
  { ageSeconds: 21 * 86_400, country: 'GB', link: 'guide', device: 'mobile', referrer: 'google.com' },
  { ageSeconds: 10 * 86_400, country: 'SG', link: 'launch', device: 'mobile', referrer: directReferrer },
  {
    ageSeconds: 6 * 86_400,
    country: 'US',
    link: 'launch',
    device: 'desktop',
    referrer: 'newsletter.example.com',
  },
  { ageSeconds: 5 * 86_400, country: 'JP', link: 'event', device: 'mobile', referrer: directReferrer },
  { ageSeconds: 4 * 86_400, country: 'GB', link: 'guide', device: 'desktop', referrer: directReferrer },
  { ageSeconds: 3 * 86_400, country: 'US', link: 'launch', device: 'desktop', referrer: 'google.com' },
  { ageSeconds: 2 * 86_400, country: 'GB', link: 'launch', device: 'mobile', referrer: directReferrer },
  { ageSeconds: 86_400, country: 'SG', link: 'guide', device: 'mobile', referrer: 'newsletter.example.com' },
  { ageSeconds: 12 * 3600, country: 'JP', link: 'event', device: 'desktop', referrer: directReferrer },
  { ageSeconds: 4 * 3600, country: 'US', link: 'launch', device: 'desktop', referrer: directReferrer },
  { ageSeconds: 1640, country: 'US', link: 'launch', device: 'desktop', referrer: directReferrer },
  { ageSeconds: 1450, country: 'GB', link: 'guide', device: 'mobile', referrer: 'google.com' },
  { ageSeconds: 1310, country: 'SG', link: 'launch', device: 'mobile', referrer: directReferrer },
  { ageSeconds: 1180, country: 'US', link: 'launch', device: 'desktop', referrer: 'newsletter.example.com' },
  { ageSeconds: 910, country: 'JP', link: 'event', device: 'mobile', referrer: directReferrer },
  { ageSeconds: 740, country: 'GB', link: 'guide', device: 'desktop', referrer: directReferrer },
  { ageSeconds: 510, country: 'US', link: 'launch', device: 'desktop', referrer: 'google.com' },
  { ageSeconds: 370, country: 'GB', link: 'launch', device: 'mobile', referrer: directReferrer },
  { ageSeconds: 265, country: 'SG', link: 'guide', device: 'mobile', referrer: 'newsletter.example.com' },
  { ageSeconds: 220, country: 'JP', link: 'event', device: 'desktop', referrer: directReferrer },
  { ageSeconds: 80, country: 'SG', link: 'guide', device: 'mobile', referrer: 'newsletter.example.com' },
  { ageSeconds: 20, country: 'US', link: 'launch', device: 'desktop', referrer: directReferrer },
]

function observationsFor(variant: SnapshotVariant) {
  if (variant === 'empty') return []
  if (variant === 'single') return observations.slice(-1)
  if (variant === 'history') return observations.filter((observation) => observation.ageSeconds >= 300)
  if (variant === 'sampled') {
    return observations.filter((_observation, index) => index % 2 === 0)
  }
  return observations
}

function snapshot(now: number, variant: SnapshotVariant, minutes: LiveAnalyticsMinutes) {
  const sampled = variant === 'sampled'
  return createLiveAnalyticsPreviewSnapshot(
    now,
    observationsFor(variant).map((observation) => ({
      ...observation,
      ...places[observation.country],
      linkId: `demo-link-${observation.link}`,
      link: links[observation.link],
      faviconSrc: favicons[observation.link],
      referrerFaviconSrc: observation.referrer === 'google.com' ? googleIcon : null,
      weight: sampled ? 2 : 1,
    })),
    sampled,
    minutes,
  )
}

type Scenario = ComponentProps<typeof LiveAnalyticsIndicatorDebug>['scenario']
const defaultAppearance: Required<LiveAnalyticsMapAppearance> = {
  coreSize: 3,
  haloStrength: 1,
  haloRadius: 1,
  markerScale: 1,
}
const scenarioLabels: Record<Scenario, string> = {
  snapshot: 'Snapshot',
  recent: 'Recent click',
  older: 'Older click',
  volume: 'Weighted volume',
  focus: 'Country focus',
  edges: 'Edge locations',
}
const periods = liveAnalyticsPeriods.map((period) => ({ value: String(period.minutes), label: period.label }))
function appearanceChanged(appearance: Required<LiveAnalyticsMapAppearance>) {
  return (
    appearance.coreSize !== defaultAppearance.coreSize ||
    appearance.haloStrength !== defaultAppearance.haloStrength ||
    appearance.haloRadius !== defaultAppearance.haloRadius ||
    appearance.markerScale !== defaultAppearance.markerScale
  )
}

// Explicitly fictional data for UI inspection. It never reaches the production dashboard or API.
export default function LiveAnalyticsDashboardPreview({ immersive = false }: { immersive?: boolean }) {
  const [variant, setVariant] = useState<Variant>('traffic')
  const [minutes, setMinutes] = useState<LiveAnalyticsMinutes>(liveAnalyticsDefaultMinutes)
  const [scenario, setScenario] = useState<Scenario>('snapshot')
  const [appearance, setAppearance] = useState(defaultAppearance)
  const indicatorLab = scenario !== 'snapshot' || appearanceChanged(appearance)
  const updatePreview = scenario === 'snapshot' && ['failed', 'waiting', 'stale'].includes(variant)
  const [now] = useState(Date.now)
  const [fullscreen, setFullscreen] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const data = useMemo(() => {
    if (scenario !== 'snapshot') return createLiveAnalyticsIndicatorSnapshot(now, scenario, minutes)
    if (variant === 'loading' || variant === 'unavailable') return undefined
    // An older retained snapshot exercises refresh health without changing its recorded timestamps.
    if (variant === 'failed' || variant === 'waiting' || variant === 'stale')
      return snapshot(now - 120_000, 'traffic', minutes)
    return snapshot(now, variant, minutes)
  }, [variant, now, scenario, minutes])
  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === frame.current)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  const resetIndicators = () => {
    setScenario('snapshot')
    setAppearance(defaultAppearance)
    setVariant('traffic')
  }
  const selectScenario = (next: Scenario) => {
    setScenario(next)
    if (next === 'snapshot') setVariant('traffic')
  }
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement === frame.current) await document.exitFullscreen()
      else if (frame.current?.requestFullscreen) await frame.current.requestFullscreen()
      else notify('Full screen is not available in this browser.', 'error')
    } catch {
      notify('Could not enter full screen. Try again from this browser window.', 'error')
    }
  }
  return (
    <LiveAnalyticsFrame ref={frame} bleed={immersive} aria-label="Hiko Live preview">
      <div {...stylex.props(styles.bar)}>
        <header {...stylex.props(styles.header)}>
          <div {...stylex.props(styles.title)}>
            <PageHeaderHeading>
              <PageHeaderTitle>Hiko Live</PageHeaderTitle>
              <Badge tone="warning">{indicatorLab ? 'Indicator lab' : 'Demo snapshot'}</Badge>
            </PageHeaderHeading>
          </div>
          <SegmentedControl
            aria-label="Demo history period"
            options={periods}
            value={String(minutes)}
            onValueChange={(value) => setMinutes(Number(value) as LiveAnalyticsMinutes)}
            xstyle={styles.periods}
          />
          {scenario === 'snapshot' ? (
            <SegmentedControl
              aria-label="Demo dashboard state"
              options={variants}
              value={variant}
              onValueChange={setVariant}
              xstyle={styles.variants}
            />
          ) : (
            <p {...stylex.props(styles.scenario)}>{scenarioLabels[scenario]} · Fictional snapshot</p>
          )}
          <div {...stylex.props(styles.actions)}>
            {indicatorLab && (
              <Button variant="ghost" onClick={resetIndicators}>
                Exit lab
              </Button>
            )}
            <LiveAnalyticsIndicatorDebug
              scenario={scenario}
              onScenarioChange={selectScenario}
              appearance={appearance}
              onAppearanceChange={setAppearance}
              onReset={resetIndicators}
              portalContainer={frame}
            />
            <Button variant="ghost" onClick={() => void toggleFullscreen()}>
              {fullscreen ? 'Exit full screen' : 'Full screen'}
            </Button>
          </div>
        </header>
      </div>
      <LiveAnalyticsDashboard
        isStaticSample={!updatePreview}
        portalContainer={frame}
        key={`${variant}:${scenario}:${minutes}`}
        data={data}
        unavailable={scenario === 'snapshot' && variant === 'unavailable'}
        failed={scenario === 'snapshot' && variant === 'failed'}
        waiting={scenario === 'snapshot' && variant === 'waiting'}
        notice="Click analytics is unavailable for this environment"
        status={
          indicatorLab
            ? 'Fictional indicator lab · Does not refresh automatically'
            : updatePreview
              ? 'Fictional refresh state · No network requests or automatic updates'
              : 'Fictional demo traffic · Does not refresh automatically'
        }
        mapAppearance={appearance}
        initialCountry={scenario === 'focus' ? 'US' : null}
      />
    </LiveAnalyticsFrame>
  )
}

// The header row fits title, states and full screen side by side. Narrower, full screen joins the title and
// the states take a row of their own; on a phone they settle into even tiles. Nothing scrolls sideways, so
// every option stays visible, including under keyboard focus.
const stacked = '@container (max-width: 719px)'
const tight = '@container (max-width: 399px)'

const styles = stylex.create({
  bar: { minWidth: 0, containerType: 'inline-size' },
  header: {
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0, 1fr) minmax(0, auto)', [stacked]: 'minmax(0, 1fr) auto' },
    gridTemplateAreas: {
      default: '"title screen" "periods states"',
      [stacked]: '"title screen" "periods periods" "states states"',
    },
    alignItems: 'center',
    columnGap: space.sm,
    rowGap: space.md,
    minHeight: 32,
  },
  title: { gridArea: 'title', minWidth: 0 },
  periods: { gridArea: 'periods', width: 'fit-content', maxWidth: '100%', minWidth: 0, flexWrap: 'wrap' },
  variants: {
    gridArea: 'states',
    minWidth: 0,
    maxWidth: '100%',
    boxSizing: 'border-box',
    flexWrap: 'wrap',
    display: { default: 'inline-flex', [tight]: 'grid' },
    gridTemplateColumns: { default: null, [tight]: 'repeat(3, minmax(0, 1fr))' },
    width: { default: 'fit-content', [tight]: '100%' },
    justifySelf: { default: 'end', [stacked]: 'start', [tight]: 'stretch' },
  },
  actions: {
    gridArea: 'screen',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  scenario: { gridArea: 'states', margin: 0, fontSize: 12, lineHeight: 1.5, color: content.secondary },
})
