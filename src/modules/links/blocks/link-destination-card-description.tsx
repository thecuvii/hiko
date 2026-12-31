import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content } from '@/styles/tokens.stylex'

export function LinkDestinationCardDescription(props: ComponentProps<'p'>) {
  return <p {...props} {...stylex.props(styles.description)} />
}

const styles = stylex.create({
  description: { margin: 0, marginTop: 4, color: content.secondary },
})
