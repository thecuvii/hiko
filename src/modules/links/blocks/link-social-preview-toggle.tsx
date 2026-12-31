import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// The checkbox that turns a custom social preview on, with its field label beside it.
export function LinkSocialPreviewToggle(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.toggle)} />
}

const styles = stylex.create({
  toggle: { display: 'flex', alignItems: 'center', gap: 10 },
})
