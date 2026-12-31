import * as stylex from '@stylexjs/stylex'
import alpha2To3 from 'countries-list/minimal/countries.2to3.min.json'
import { CountryIcon } from '@/components/icons/country-icon'

const knownCountries = new Set(Object.keys(alpha2To3))

// Local emoji keep country identity available without fetching third-party flag assets.
export function CountryFlag({ code, xstyle }: { code: string; xstyle?: stylex.StyleXStyles }) {
  const country = code.trim().toUpperCase()
  return (
    <span aria-hidden="true" {...stylex.props(styles.flag, xstyle)}>
      {knownCountries.has(country) ? (
        String.fromCodePoint(...Array.from(country, (letter) => letter.charCodeAt(0) + 127397))
      ) : (
        <CountryIcon xstyle={styles.fallback} />
      )}
    </span>
  )
}

const styles = stylex.create({
  flag: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: 18,
    height: 18,
    fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif',
    fontSize: 16,
    lineHeight: 1,
    verticalAlign: 'middle',
  },
  fallback: { width: '100%', height: '100%' },
})
