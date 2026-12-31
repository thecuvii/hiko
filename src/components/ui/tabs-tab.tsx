import * as stylex from '@stylexjs/stylex'
import { Tabs } from '@base-ui/react/tabs'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { segmentedStyles } from './segmented-styles'

export function TabsTab(props: ComponentProps<typeof Tabs.Tab>) {
  return <Tabs.Tab {...props} {...stylex.props(segmentedStyles.item, focusRing.inside)} />
}
