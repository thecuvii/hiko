import * as stylex from '@stylexjs/stylex'
import { Combobox } from '@base-ui/react/combobox'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { background, border, content, radius, text } from '@/styles/tokens.stylex'

// One chosen value inside ComboboxChips, usually followed by a ComboboxChipRemove.
export function ComboboxChip(props: ComponentProps<typeof Combobox.Chip>) {
  return <Combobox.Chip {...props} {...stylex.props(styles.chip, focusRing.outside)} />
}

const styles = stylex.create({
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    height: 22,
    paddingInline: 6,
    borderRadius: radius.sm,
    fontSize: text.sm,
    color: content.primary,
    backgroundColor: background.raised,
    // The light field shares the chip's fill, so an outline keeps the chip visible.
    boxShadow: `inset 0 0 0 1px ${border.default}`,
  },
})
