import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { DestinationArrowIcon } from '@/components/icons/destination-arrow-icon'
import { content } from '@/styles/tokens.stylex'

// Where the link sends people by default, after an arrow turning from the short link before it; its one-line
// URL gives way first when the line runs out of room.
export function LinkDetailDestination({ children, ...props }: ComponentProps<'span'>) {
  return (
    <span {...props} {...stylex.props(styles.destination)}>
      <DestinationArrowIcon xstyle={styles.arrow} />
      {children}
    </span>
  )
}

const styles = stylex.create({
  destination: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    minWidth: 0,
    maxWidth: '100%',
    color: content.secondary,
  },
  // Drawn at the line's size rather than the 18px frame, so it reads with the text.
  arrow: { flexShrink: 0, width: 14, height: 14, color: content.tertiary },
})
