import * as stylex from '@stylexjs/stylex'
import { Field as BaseField } from '@base-ui/react/field'
import type { ComponentProps } from 'react'

// Groups one control with its label, stacked.
export function Field(props: ComponentProps<typeof BaseField.Root>) {
  return <BaseField.Root {...props} {...stylex.props(styles.root)} />
}

const styles = stylex.create({
  root: { display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, maxWidth: '100%' },
})
