import * as stylex from '@stylexjs/stylex'
import { Popover } from '@base-ui/react/popover'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Names the popover it sits in.
export function PopoverTitle(props: ComponentProps<typeof Popover.Title>) {
  return <Popover.Title {...props} {...stylex.props(styles.title)} />
}

const styles = stylex.create({
  title: { margin: 0, fontSize: text.md, fontWeight: 600, color: content.primary },
})
