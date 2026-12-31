import * as stylex from '@stylexjs/stylex'
import { Toolbar } from '@base-ui/react/toolbar'
import type { ComponentProps } from 'react'
import { border } from '@/styles/tokens.stylex'

export function ToolbarSeparator(props: ComponentProps<typeof Toolbar.Separator>) {
  return <Toolbar.Separator {...props} {...stylex.props(styles.separator)} />
}

const styles = stylex.create({
  separator: { flexShrink: 0, width: 1, height: 20, backgroundColor: border.default },
})
