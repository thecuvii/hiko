import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

export function LinkRouteWorkspaceActionGroup({
  align = 'start',
  ...props
}: ComponentProps<'div'> & { align?: 'start' | 'end' }) {
  return <div {...props} {...stylex.props(styles.group, align === 'end' && styles.end)} />
}

const styles = stylex.create({
  group: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space.sm, minWidth: 0 },
  end: { marginInlineStart: 'auto' },
})
