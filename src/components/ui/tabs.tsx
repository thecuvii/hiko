import * as stylex from '@stylexjs/stylex'
import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// Stacks a TabsList above its TabsPanels.
export function Tabs({
  xstyle,
  ...props
}: ComponentProps<typeof BaseTabs.Root> & { xstyle?: stylex.StyleXStyles }) {
  return <BaseTabs.Root {...props} {...stylex.props(styles.tabs, xstyle)} />
}

const styles = stylex.create({
  tabs: { display: 'flex', flexDirection: 'column', gap: space.lg },
})
