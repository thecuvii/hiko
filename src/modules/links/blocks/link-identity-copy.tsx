import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { CopyButton } from '@/components/ui/copy-button'
import { focusRing } from '@/styles/focus-ring'
import { space } from '@/styles/tokens.stylex'

// The short link's quiet copy button beside it, in a LinkIdentityTitle or a link page's header. Its hit target reaches back over the line's gap,
// so the icon sits close to the text it copies without a smaller target; its focus ring stays inside, off
// the text. A revealed button waits, where there is a pointer, until its line is hovered or it is focused; it
// keeps its room, so nothing beside it moves, and draws its icon at the arrow's size, for a list's small lines.
export function LinkIdentityCopy({
  reveal = false,
  ...props
}: Omit<ComponentProps<typeof CopyButton>, 'quiet' | 'xstyle' | 'iconXstyle'> & { reveal?: boolean }) {
  return (
    <CopyButton
      {...props}
      quiet
      iconXstyle={reveal && styles.glyph}
      xstyle={[focusRing.inside, styles.copy, reveal && styles.reveal]}
    />
  )
}

const styles = stylex.create({
  copy: { marginInlineStart: `calc(-1 * ${space.xs})` },
  glyph: { width: 14, height: 14 },
  reveal: {
    opacity: {
      default: 1,
      '@media (hover: hover)': {
        default: 0,
        [stylex.when.ancestor(':hover')]: 1,
        ':focus-visible': 1,
      },
    },
  },
})
