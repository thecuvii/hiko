import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

export function LinkCountryRuleDestination(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.destination)} />
}

const styles = stylex.create({
  destination: { display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 },
})
