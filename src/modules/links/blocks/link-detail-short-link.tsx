import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space } from '@/styles/tokens.stylex'

// The short link with its copy button and earlier addresses, kept together when the line wraps.
export function LinkDetailShortLink(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.shortLink)} />
}

const styles = stylex.create({
  shortLink: {
    display: 'inline-flex',
    alignItems: 'center',
    // Beside the page title, it centers on the title's line rather than the copy button's baseline.
    alignSelf: 'center',
    gap: space.xs,
    minWidth: 0,
    maxWidth: '100%',
    color: content.primary,
  },
})
