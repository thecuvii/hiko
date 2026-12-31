import * as stylex from '@stylexjs/stylex'
import { Input as BaseInput } from '@base-ui/react/input'
import type { ComponentProps } from 'react'
import { control } from '@/styles/tokens.stylex'
import { controlStyles } from './control-styles'

export function Input({
  xstyle,
  ...props
}: ComponentProps<typeof BaseInput> & { xstyle?: stylex.StyleXStyles }) {
  return (
    <BaseInput {...props} {...stylex.props(controlStyles.base, controlStyles.field, styles.input, xstyle)} />
  )
}

const styles = stylex.create({
  input: {
    // Leaves room for a leading input group addon and the control gap after it.
    paddingInlineStart: {
      default: control.paddingInline,
      [stylex.when.ancestor(':is([data-slot="input-group"])')]:
        `calc(${control.paddingInline} + ${control.iconSize} + ${control.gap})`,
    },
  },
})
