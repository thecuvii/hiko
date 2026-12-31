import * as stylex from '@stylexjs/stylex'
import { Menu } from '@base-ui/react/menu'
import { menu } from '@/styles/tokens.stylex'

// A full-width line between menu groups.
export function MenuSeparator() {
  return <Menu.Separator {...stylex.props(styles.separator)} />
}

const styles = stylex.create({
  separator: { height: 1, marginBlock: 4, marginInline: -4, backgroundColor: menu.separator },
})
