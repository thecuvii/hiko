import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

export function LinkRouteExplanation(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.explanation)} />
}

const styles = stylex.create({
  explanation: {
    maxWidth: 360,
    color: content.secondary,
    fontSize: text.sm,
    lineHeight: 1.5,
    overflowWrap: 'anywhere',
  },
})
