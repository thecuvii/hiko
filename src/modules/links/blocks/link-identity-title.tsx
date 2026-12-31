import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The first line of a LinkIdentity: the short link, its copy button and any status badge. The line keeps the
// text's height; a taller button overhangs it instead of pushing the second line away. Marked, so a copy button
// that waits for the pointer shows while the line is hovered.
export function LinkIdentityTitle(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(stylex.defaultMarker(), styles.title)} />
}

const styles = stylex.create({
  title: { display: 'flex', alignItems: 'center', gap: space.xs, minWidth: 0, height: 20 },
})
