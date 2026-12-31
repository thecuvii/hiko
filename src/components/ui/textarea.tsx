import * as stylex from '@stylexjs/stylex'
import { Field } from '@base-ui/react/field'
import type { ComponentProps } from 'react'
import { controlStyles } from './control-styles'

// Multi-line text entry that matches Input.
export function Textarea(props: Omit<ComponentProps<typeof Field.Control>, 'render'> & { rows?: number }) {
  const { rows = 3, ...rest } = props
  return (
    <Field.Control
      {...rest}
      render={<textarea rows={rows} />}
      {...stylex.props(controlStyles.base, controlStyles.field, styles.textarea)}
    />
  )
}

const styles = stylex.create({
  textarea: { height: 'auto', minHeight: 64, paddingBlock: 8, resize: 'vertical', lineHeight: 1.5 },
})
