import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content } from '@/styles/tokens.stylex'

// The actor, or a target that can no longer be opened.
export function AuditSentenceEmphasis(props: ComponentProps<'strong'>) {
  return <strong {...props} {...stylex.props(styles.emphasis)} />
}

const styles = stylex.create({
  emphasis: { fontWeight: 500, color: content.primary },
})
