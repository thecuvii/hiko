import * as stylex from '@stylexjs/stylex'
import { Select } from '@base-ui/react/select'
import { CheckIcon } from '@/components/icons/check-icon'
import type { ComponentProps, ReactNode } from 'react'
import { content, text } from '@/styles/tokens.stylex'
import { menuStyles } from './menu-styles'

// An optional description explains the choice in the list without appearing in the trigger.
export function SelectItem({
  children,
  description,
  ...props
}: ComponentProps<typeof Select.Item> & { description?: ReactNode }) {
  return (
    <Select.Item {...props} {...stylex.props(menuStyles.item, styles.item)}>
      <span {...stylex.props(styles.text)}>
        <Select.ItemText>{children}</Select.ItemText>
        {description && <span {...stylex.props(styles.description)}>{description}</span>}
      </span>
      <Select.ItemIndicator {...stylex.props(menuStyles.indicator)}>
        <CheckIcon />
      </Select.ItemIndicator>
    </Select.Item>
  )
}

const styles = stylex.create({
  // Grows past the menu row height when a description wraps under the label.
  item: { height: 'auto', minHeight: 32, paddingBlock: 6 },
  text: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  description: { maxWidth: 280, fontSize: text.sm, lineHeight: 1.45, color: content.secondary },
})
