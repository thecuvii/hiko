import * as stylex from '@stylexjs/stylex'
import { Toolbar } from '@base-ui/react/toolbar'
import type { ComponentProps } from 'react'
import { control, space } from '@/styles/tokens.stylex'

// Related controls kept together; the end variant pushes the group to the far edge of the toolbar. End groups
// hold ghost buttons at the default size, which draw no edge, so the group gives back their padding to line
// their content up with the edge of the page.
export function ToolbarGroup({
  align = 'start',
  ...props
}: ComponentProps<typeof Toolbar.Group> & { align?: 'start' | 'end' }) {
  return <Toolbar.Group {...props} {...stylex.props(styles.group, aligns[align])} />
}

const styles = stylex.create({
  group: { display: 'flex', alignItems: 'center', gap: space.xs },
})

const aligns = stylex.create({
  start: {},
  end: { marginInlineStart: 'auto', marginInlineEnd: `calc(-1 * ${control.paddingInline})` },
})
