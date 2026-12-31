import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The foot of LinkFiltersTabs, holding the action that clears every filter.
export function LinkFiltersFooter(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.footer)} />
}

const styles = stylex.create({
  footer: { display: 'flex', marginTop: 'auto', paddingTop: space.sm },
})
