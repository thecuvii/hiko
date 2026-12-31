import * as stylex from '@stylexjs/stylex'
import { Tabs } from '@base-ui/react/tabs'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

export function TabsPanel(props: ComponentProps<typeof Tabs.Panel>) {
  return <Tabs.Panel {...props} {...stylex.props(styles.panel)} />
}

const styles = stylex.create({
  panel: { display: 'flex', flexDirection: 'column', gap: space.lg, outline: 'none' },
})
