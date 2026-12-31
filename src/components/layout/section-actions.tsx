import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'

// Controls on the title's line at the end of a SectionHeader; their negative block margin keeps a control
// taller than the title from pushing the description down.
export function SectionActions(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.actions)} />
}

const styles = stylex.create({
  actions: {
    gridColumn: { default: 2, [breakpoints.phone]: 1 },
    gridRow: { default: 1, [breakpoints.phone]: 'auto' },
    alignSelf: 'center',
    marginBlock: { default: -8, [breakpoints.phone]: 0 },
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.sm,
    paddingTop: { default: null, [breakpoints.phone]: space.sm },
  },
})
