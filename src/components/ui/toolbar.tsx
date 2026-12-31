import * as stylex from '@stylexjs/stylex'
import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A row of controls that arrow keys move between; wrap each control in ToolbarButton or ToolbarInput.
export function Toolbar({
  xstyle,
  ...props
}: ComponentProps<typeof BaseToolbar.Root> & { xstyle?: stylex.StyleXStyles }) {
  return <BaseToolbar.Root {...props} {...stylex.props(styles.toolbar, xstyle)} />
}

const styles = stylex.create({
  toolbar: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space.sm, minWidth: 0 },
})
