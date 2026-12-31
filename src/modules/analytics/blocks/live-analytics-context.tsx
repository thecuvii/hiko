import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, font, space, text } from '@/styles/tokens.stylex'

// The status line under the dashboard: refresh and snapshot times on one side, what the data counts on the other.
export function LiveAnalyticsContext(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.root)} />
}

const styles = stylex.create({
  root: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: space.xl,
    rowGap: space.xs,
    fontFamily: font.mono,
    fontSize: text.xs,
    lineHeight: 1.5,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: content.tertiary,
  },
})
