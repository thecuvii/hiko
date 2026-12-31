import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// The second line of a LinkIdentity: where the link goes, who made it and when. A quiet line steps back to the
// faintest text, for lists that read the first line alone at a glance.
export function LinkIdentityMeta({ quiet = false, ...props }: ComponentProps<'div'> & { quiet?: boolean }) {
  return <div {...props} {...stylex.props(styles.meta, quiet && styles.quiet)} />
}

const styles = stylex.create({
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    minWidth: 0,
    fontSize: text.sm,
    color: content.secondary,
    whiteSpace: 'nowrap',
  },
  quiet: { color: content.tertiary },
})
