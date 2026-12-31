import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

export function PageHeaderActions(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.actions)} />
}

const styles = stylex.create({
  actions: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
})
