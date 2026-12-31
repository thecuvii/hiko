import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

export function AnalyticsBreakdownList(props: ComponentProps<'ol'>) {
  return <ol {...props} {...stylex.props(styles.list)} />
}

const styles = stylex.create({
  list: { display: 'flex', flexDirection: 'column', gap: 2, margin: 0, padding: 0, listStyle: 'none' },
})
