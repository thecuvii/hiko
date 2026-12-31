import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

export function SharedAnalyticsFrame(props: ComponentProps<'main'>) {
  return <main {...props} {...stylex.props(styles.page)} />
}

const styles = stylex.create({
  page: {
    maxWidth: 1100,
    marginInline: 'auto',
    padding: { default: space.xl, '@media (max-width: 600px)': space.md },
    display: 'flex',
    flexDirection: 'column',
    gap: space.xl,
    minWidth: 0,
  },
})
