import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'

// One Field per UTM parameter, two to a row; one column where the content is narrow.
export function LinkUtmFields(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.fields)} />
}

const styles = stylex.create({
  fields: {
    display: 'grid',
    gridTemplateColumns: { default: 'repeat(2, minmax(0, 1fr))', [breakpoints.content]: 'minmax(0, 1fr)' },
    gap: space.lg,
  },
})
