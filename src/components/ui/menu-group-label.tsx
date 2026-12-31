import * as stylex from '@stylexjs/stylex'
import { Menu } from '@base-ui/react/menu'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

export function MenuGroupLabel(props: ComponentProps<typeof Menu.GroupLabel>) {
  return <Menu.GroupLabel {...props} {...stylex.props(styles.label)} />
}

const styles = stylex.create({
  label: {
    paddingInline: 8,
    paddingTop: 6,
    paddingBottom: 4,
    fontSize: text.sm,
    fontWeight: 500,
    color: content.tertiary,
  },
})
