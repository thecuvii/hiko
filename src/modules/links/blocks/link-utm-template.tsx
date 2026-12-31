import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The UTM template select, taking the row, with its Apply button after it.
export function LinkUtmTemplate(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.template)} />
}

const styles = stylex.create({
  template: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'center',
    gap: space.sm,
  },
})
