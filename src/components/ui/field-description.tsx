import * as stylex from '@stylexjs/stylex'
import { Field } from '@base-ui/react/field'
import type { ComponentProps } from 'react'
import { content, state, text } from '@/styles/tokens.stylex'

// Tones report a check on the field's value, such as an invalid URL or a free short code.
export function FieldDescription({
  tone = 'neutral',
  ...props
}: ComponentProps<typeof Field.Description> & { tone?: 'neutral' | 'error' | 'warning' | 'success' }) {
  return <Field.Description {...props} {...stylex.props(styles.description, tones[tone])} />
}

const styles = stylex.create({
  // Sits closer to its control than the label does.
  description: {
    margin: 0,
    marginTop: -4,
    fontSize: text.sm,
    lineHeight: 1.5,
    color: content.secondary,
    textWrap: 'pretty',
  },
})

const tones = stylex.create({
  neutral: {},
  error: { color: state.errorText },
  warning: { color: state.warningForeground },
  success: { color: state.successForeground },
})
