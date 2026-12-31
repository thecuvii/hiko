import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { menu, space } from '@/styles/tokens.stylex'

export function LinkFiltersTabs(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.tabs)} />
}

const styles = stylex.create({
  tabs: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    padding: space.xs,
    borderInlineEndWidth: 1,
    borderInlineEndStyle: 'solid',
    borderInlineEndColor: menu.separator,
  },
})
