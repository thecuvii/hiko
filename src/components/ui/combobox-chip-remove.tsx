import * as stylex from '@stylexjs/stylex'
import { Combobox } from '@base-ui/react/combobox'
import { CloseIcon } from '@/components/icons/close-icon'
import type { ComponentProps } from 'react'
import { content, radius } from '@/styles/tokens.stylex'

// Removes its ComboboxChip's value; name it with aria-label.
export function ComboboxChipRemove(props: Omit<ComponentProps<typeof Combobox.ChipRemove>, 'children'>) {
  return (
    <Combobox.ChipRemove {...props} {...stylex.props(styles.remove)}>
      <CloseIcon xstyle={styles.icon} />
    </Combobox.ChipRemove>
  )
}

const styles = stylex.create({
  remove: {
    display: 'inline-flex',
    padding: 0,
    borderWidth: 0,
    borderRadius: radius.xs,
    color: content.secondary,
    cursor: 'pointer',
    backgroundColor: 'transparent',
  },
  // Sized to the chip's text rather than the 18px control icon.
  icon: { width: 14, height: 14 },
})
