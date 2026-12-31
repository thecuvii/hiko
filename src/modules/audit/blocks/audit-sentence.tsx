import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content } from '@/styles/tokens.stylex'

// A change told as a sentence; AuditSentenceEmphasis and AuditSentenceLink pick out who and what.
export function AuditSentence(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.sentence)} />
}

const styles = stylex.create({
  sentence: { fontWeight: 400, color: content.secondary, overflowWrap: 'anywhere' },
})
