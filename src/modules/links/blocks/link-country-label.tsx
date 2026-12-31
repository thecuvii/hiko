import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { CountryFlag } from '@/components/ui/country-flag'
import { space } from '@/styles/tokens.stylex'

export function LinkCountryLabel({ code, children }: { code: string; children: ReactNode }) {
  return (
    <span {...stylex.props(styles.country)}>
      <CountryFlag code={code} />
      <span {...stylex.props(styles.label)}>{children}</span>
    </span>
  )
}

const styles = stylex.create({
  country: { display: 'inline-flex', alignItems: 'center', gap: space.sm, minWidth: 0, maxWidth: '100%' },
  label: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
})
