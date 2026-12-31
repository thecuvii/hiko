import * as stylex from '@stylexjs/stylex'
import { Select } from '@base-ui/react/select'
import { ChevronDownIcon } from '@/components/icons/chevron-down-icon'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { content } from '@/styles/tokens.stylex'
import { controlStyles } from './control-styles'

// A pressable control that shows a field value; it fills its container unless given a width.
export function SelectTrigger({
  xstyle,
  children,
  ...props
}: ComponentProps<typeof Select.Trigger> & { xstyle?: stylex.StyleXStyles }) {
  return (
    <Select.Trigger
      {...props}
      {...stylex.props(
        controlStyles.base,
        controlStyles.pressable,
        focusRing.outside,
        styles.trigger,
        xstyle,
      )}
    >
      {children}
      <Select.Icon aria-hidden="true" {...stylex.props(styles.icon)}>
        <ChevronDownIcon />
      </Select.Icon>
    </Select.Trigger>
  )
}

const styles = stylex.create({
  trigger: {
    display: 'flex',
    justifyContent: 'space-between',
    width: '100%',
    fontWeight: 400,
    textAlign: 'left',
  },
  icon: { display: 'flex', flexShrink: 0, color: content.secondary },
})
