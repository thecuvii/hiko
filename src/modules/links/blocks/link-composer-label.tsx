import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A field's label row: the FieldLabel, then what sits at its end, such as a LinkFieldSource.
export function LinkComposerLabel(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.label)} />
}

const styles = stylex.create({
  label: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    minHeight: 18,
  },
})
