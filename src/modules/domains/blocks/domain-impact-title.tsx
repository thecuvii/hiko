import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Names what the impact covers, such as the period its numbers come from.
export function DomainImpactTitle(props: ComponentProps<'h3'>) {
  return <h3 {...props} {...stylex.props(styles.title)} />
}

const styles = stylex.create({
  title: { margin: 0, fontSize: text.sm, fontWeight: 600, color: content.secondary },
})
