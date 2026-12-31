import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

export function StepDescription(props: ComponentProps<'p'>) {
  return <p {...props} {...stylex.props(styles.description)} />
}

const styles = stylex.create({
  description: {
    margin: 0,
    fontSize: text.sm,
    lineHeight: 1.5,
    color: content.secondary,
    textWrap: 'pretty',
  },
})
