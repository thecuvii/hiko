import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

export function LinkCountryRuleCountry(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.country)} />
}

const styles = stylex.create({
  country: { display: 'flex', flexDirection: 'column', gap: 6 },
})
