import * as stylex from '@stylexjs/stylex'
import { Popover } from '@base-ui/react/popover'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Describes the popover it sits in.
export function PopoverDescription(props: ComponentProps<typeof Popover.Description>) {
  return <Popover.Description {...props} {...stylex.props(styles.description)} />
}

const styles = stylex.create({
  description: { margin: 0, fontSize: text.sm, color: content.secondary },
})
