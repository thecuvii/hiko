import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'

// The text of the export and import buttons: kept for assistive tech while phones show the icon only.
export function LinkToolbarTransferLabel(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.label)} />
}

const styles = stylex.create({
  label: {
    position: { default: null, [breakpoints.phone]: 'absolute' },
    width: { default: null, [breakpoints.phone]: 1 },
    height: { default: null, [breakpoints.phone]: 1 },
    overflow: { default: null, [breakpoints.phone]: 'hidden' },
    clipPath: { default: null, [breakpoints.phone]: 'inset(50%)' },
    whiteSpace: 'nowrap',
  },
})
