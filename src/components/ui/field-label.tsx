import * as stylex from '@stylexjs/stylex'
import { Field } from '@base-ui/react/field'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Button-like controls such as select triggers need nativeLabel={false}; the label then renders a div.
export function FieldLabel({ nativeLabel = true, render, ...props }: ComponentProps<typeof Field.Label>) {
  return (
    <Field.Label
      nativeLabel={nativeLabel}
      render={render ?? (nativeLabel ? undefined : <div />)}
      {...props}
      {...stylex.props(styles.label)}
    />
  )
}

const styles = stylex.create({
  label: {
    fontSize: text.md,
    fontWeight: 500,
    lineHeight: 1.3,
    color: content.primary,
  },
})
