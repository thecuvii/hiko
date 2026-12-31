import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { border, radius } from '@/styles/tokens.stylex'

// How the destination presents itself to social apps: LinkDestinationCardImage, then LinkDestinationCardText.
// Bare, it takes the edge of the surface it fills, such as a LinkDrawerFrame.
export function LinkDestinationCard({ bare = false, ...props }: ComponentProps<'div'> & { bare?: boolean }) {
  return <div role="group" {...props} {...stylex.props(styles.card, bare && styles.bare)} />
}

const styles = stylex.create({
  card: {
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: border.default,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  bare: { borderWidth: 0, borderRadius: 0 },
})
