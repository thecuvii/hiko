import * as stylex from '@stylexjs/stylex'
import { CountryFlag } from './country-flag'
import { content, space, text } from '@/styles/tokens.stylex'

const countries = [
  { code: 'US', label: 'United States' },
  { code: 'CN', label: 'China' },
  { code: 'de', label: 'Germany · lowercase code' },
  { code: 'JP', label: 'Japan' },
  { code: 'XK', label: 'Kosovo' },
  { code: 'XX', label: 'Unknown country' },
  { code: '', label: 'Missing country' },
]

export default function CountryFlagPreview() {
  return (
    <ul {...stylex.props(styles.list)}>
      {countries.map(({ code, label }) => (
        <li key={code} {...stylex.props(styles.country)}>
          <CountryFlag code={code} />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  )
}

const styles = stylex.create({
  list: { display: 'flex', flexDirection: 'column', gap: space.md, padding: 0, margin: 0, listStyle: 'none' },
  country: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    color: content.primary,
    fontSize: text.md,
  },
})
