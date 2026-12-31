import * as stylex from '@stylexjs/stylex'
import { CountryIcon } from '@/components/icons/country-icon'
import { formatShare } from '@/components/charts/format-share'
import { formatNumber } from '@/components/ui/format-number'
import { Skeleton } from '@/components/ui/skeleton'
import { CountryFlag } from '@/components/ui/country-flag'
import { focusRing } from '@/styles/focus-ring'
import { background, border, content, font, live, primary, radius, space, text } from '@/styles/tokens.stylex'
import { dimensionLabel } from '@/modules/analytics/dimension-label'
import type { LiveAnalyticsResult } from '@/modules/analytics/live-analytics-result'
import { LiveAnalyticsLabel } from './live-analytics-label'

// Touch rows grow to a fingertip; mouse and pen keep the dense desktop list.
const coarse = '@media (pointer: coarse)'

// The countries beside the map. Hovering or focusing a row previews it on the map; pressing it focuses the map
// and recent activity on that country. A country chosen on the map can sit outside the provider's ranking; it
// joins the list by its full name, counted from its mapped locations.
export function LiveAnalyticsGeography({
  data,
  activeCountry,
  onSelectCountry,
  onPreviewCountry,
}: {
  data?: LiveAnalyticsResult
  activeCountry: string | null
  onSelectCountry: (country: string | null) => void
  onPreviewCountry: (country: string | null) => void
}) {
  const ranked = (data?.countries ?? []).slice(0, 7).map((country) => ({ ...country, mapped: false }))
  const outside =
    data && activeCountry && !ranked.some((country) => country.value === activeCountry)
      ? {
          value: activeCountry,
          label: dimensionLabel('country', activeCountry),
          visits: data.points
            .filter((point) => point.country === activeCountry)
            .reduce((sum, point) => sum + point.visits, 0),
          mapped: true,
        }
      : null
  const countries = outside ? [...ranked, outside] : ranked
  const focused = countries.find((country) => country.value === activeCountry)
  return (
    <section aria-label="Top countries" {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.heading)}>
        <LiveAnalyticsLabel icon={<CountryIcon />}>Top countries</LiveAnalyticsLabel>
        {activeCountry && (
          <button
            type="button"
            onClick={() => onSelectCountry(null)}
            {...stylex.props(styles.clear, focusRing.inside)}
          >
            Show all
          </button>
        )}
      </div>
      {!data ? (
        <div aria-hidden="true" {...stylex.props(styles.loading)}>
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} width={`${88 - index * 9}%`} />
          ))}
        </div>
      ) : countries.length === 0 ? (
        <p {...stylex.props(styles.note)}>No countries in this window</p>
      ) : (
        <ol {...stylex.props(styles.list)}>
          {countries.map((country) => {
            const active = country.value === activeCountry
            return (
              <li key={country.value}>
                <button
                  type="button"
                  aria-pressed={active}
                  title={country.label}
                  onClick={() => onSelectCountry(active ? null : country.value)}
                  onPointerEnter={() => onPreviewCountry(country.value)}
                  onPointerLeave={() => onPreviewCountry(null)}
                  onFocus={() => onPreviewCountry(country.value)}
                  onBlur={() => onPreviewCountry(null)}
                  {...stylex.props(styles.row, active && styles.active, focusRing.inside)}
                >
                  <span aria-hidden="true" {...stylex.props(styles.mark, active && styles.markActive)} />
                  <CountryFlag code={country.value} />
                  <span {...stylex.props(styles.name)}>{country.label}</span>
                  <span {...stylex.props(styles.count)}>{formatNumber(country.visits)}</span>
                  <span {...stylex.props(styles.share)}>
                    {country.mapped ? 'Map' : formatShare(country.visits, data.totals.clicks)}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
      {focused && (
        <p {...stylex.props(styles.note)}>
          {focused.mapped
            ? `${focused.label} is outside the top countries; its count covers mapped locations only`
            : `The map and recent activity focus on ${focused.label}; totals stay overall`}
        </p>
      )}
    </section>
  )
}

const styles = stylex.create({
  root: { display: 'flex', flexDirection: 'column', gap: space.sm, minWidth: 0 },
  heading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    minHeight: 24,
  },
  // The label's padding hangs past the column edge, so its text lines up with the share column below.
  clear: {
    minHeight: { default: 24, [coarse]: 40 },
    paddingInline: 4,
    marginInlineEnd: -4,
    borderWidth: 0,
    borderRadius: radius.xs,
    backgroundColor: 'transparent',
    fontFamily: font.mono,
    fontSize: text.xs,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: { default: content.secondary, ':hover': content.primary },
    cursor: 'pointer',
  },
  // Rows reach 8px past the column on both sides, so their wash has room while the text keeps the column edges.
  list: { marginBlock: 0, marginInline: -8, padding: 0, listStyle: 'none' },
  row: {
    display: 'grid',
    gridTemplateColumns: '6px 22px minmax(0, 1fr) auto 34px',
    alignItems: 'center',
    columnGap: space.sm,
    width: '100%',
    minHeight: { default: 28, [coarse]: 40 },
    paddingBlock: 0,
    paddingInline: 8,
    boxSizing: 'border-box',
    borderWidth: 0,
    borderRadius: radius.sm,
    backgroundColor: {
      default: 'transparent',
      ':hover': live.rowHover,
    },
    color: { default: content.secondary, ':hover': content.primary },
    fontSize: text.sm,
    textAlign: 'start',
    cursor: 'pointer',
    transitionProperty: 'background-color, color',
    transitionDuration: { default: '120ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    transitionTimingFunction: 'ease-out',
  },
  // Focus keeps a wash and adds a hairline, so it stays distinct from a passing hover.
  active: {
    color: content.primary,
    backgroundColor: live.rowActive,
    boxShadow: `inset 0 0 0 1px ${border.default}`,
  },
  mark: { width: 6, height: 6, backgroundColor: primary.border, opacity: 0.55 },
  markActive: { opacity: 1, boxShadow: `0 0 0 2px ${background.canvas}, 0 0 0 3px ${content.primary}` },
  name: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  count: { fontVariantNumeric: 'tabular-nums', color: content.primary },
  share: {
    fontFamily: font.mono,
    fontSize: text.xs,
    letterSpacing: '0.02em',
    textAlign: 'end',
    textTransform: 'uppercase',
    fontVariantNumeric: 'tabular-nums',
    color: content.tertiary,
  },
  note: { margin: 0, maxWidth: 300, fontSize: text.xs, lineHeight: 1.5, color: content.tertiary },
  loading: { display: 'flex', flexDirection: 'column', gap: space.md, paddingBlock: space.sm },
})
