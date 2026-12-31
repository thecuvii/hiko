import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

export function LinkRouteSummary(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.summary)} />
}

const styles = stylex.create({
  summary: { display: 'flex', flexDirection: 'column', gap: space.md, minWidth: 0 },
})
