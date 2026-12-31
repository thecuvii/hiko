import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Quiet record text: a field name, or a note standing in for a value that is not ready.
export function DomainRecordLabel(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.label)} />
}

const styles = stylex.create({
  label: { fontSize: text.sm, color: content.secondary },
})
