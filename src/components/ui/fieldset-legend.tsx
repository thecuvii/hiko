import * as stylex from '@stylexjs/stylex'
import { Fieldset } from '@base-ui/react/fieldset'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Reads like a FieldLabel, but names the whole group instead of one control.
export function FieldsetLegend(props: ComponentProps<typeof Fieldset.Legend>) {
  return <Fieldset.Legend {...props} {...stylex.props(styles.legend)} />
}

const styles = stylex.create({
  legend: {
    padding: 0,
    fontSize: text.md,
    fontWeight: 500,
    lineHeight: 1.3,
    color: content.primary,
  },
})
