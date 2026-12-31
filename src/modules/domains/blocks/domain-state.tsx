import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, primary, space, state, text } from '@/styles/tokens.stylex'

// A connection's state as an icon and a word, so it never depends on color alone; compose the icon first.
export function DomainState({
  tone,
  ...props
}: ComponentProps<'span'> & { tone: 'neutral' | 'primary' | 'success' | 'warning' | 'error' }) {
  return <span {...props} {...stylex.props(styles.state, tones[tone])} />
}

const styles = stylex.create({
  state: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xs,
    fontSize: text.sm,
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
})

const tones = stylex.create({
  neutral: { color: content.secondary },
  primary: { color: primary.text },
  success: { color: state.successForeground },
  warning: { color: state.warningForeground },
  error: { color: state.errorForeground },
})
