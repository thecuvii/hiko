import * as stylex from '@stylexjs/stylex'
import { Tabs } from '@base-ui/react/tabs'
import type { ComponentProps } from 'react'
import { segmentedStyles } from './segmented-styles'

// A segmented track; the current tab is a raised chip inside it.
export function TabsList({
  xstyle,
  ...props
}: ComponentProps<typeof Tabs.List> & { xstyle?: stylex.StyleXStyles }) {
  return <Tabs.List {...props} {...stylex.props(segmentedStyles.track, xstyle)} />
}
