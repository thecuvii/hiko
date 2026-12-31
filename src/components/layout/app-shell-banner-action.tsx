import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'

// The banner's optional action shares the desktop row and starts below its sentence on phones.
export function AppShellBannerAction(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.action)} />
}

const styles = stylex.create({
  action: {
    display: 'flex',
    gridColumn: { default: 3, [breakpoints.phone]: 2 },
    justifySelf: 'start',
  },
})
