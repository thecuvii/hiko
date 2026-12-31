import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The title row at the top of every workspace page: PageHeaderHeading, then PageHeaderActions.
export function PageHeader(props: ComponentProps<'header'>) {
  return <header {...props} {...stylex.props(styles.header)} />
}

const styles = stylex.create({
  header: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    minHeight: 32,
  },
})
