import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { DestinationBrokenIcon } from '@/components/icons/destination-broken-icon'
import { state, text } from '@/styles/tokens.stylex'

// A destination the last check could not open: the icon and words say so, so color is never the only cue.
export function LinkDestinationHealth({ children, ...props }: ComponentProps<'span'>) {
  return (
    <span {...props} {...stylex.props(styles.health)}>
      <DestinationBrokenIcon />
      {children}
    </span>
  )
}

const styles = stylex.create({
  health: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    fontSize: text.sm,
    fontWeight: 500,
    whiteSpace: 'nowrap',
    color: state.errorText,
  },
})
