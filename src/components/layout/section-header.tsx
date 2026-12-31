import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'

// SectionTitle and SectionDescription stack on the left; SectionActions sit at the end, below them on phones.
export function SectionHeader(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.header)} />
}

const styles = stylex.create({
  header: {
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0, 1fr) auto', [breakpoints.phone]: 'minmax(0, 1fr)' },
    alignItems: 'end',
    columnGap: space.md,
    rowGap: 2,
  },
})
