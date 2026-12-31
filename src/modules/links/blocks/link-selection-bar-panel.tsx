import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { PopoverContent } from '@/components/ui/popover-content'
import { space } from '@/styles/tokens.stylex'

// A small form opened from a selection bar action, such as choosing tags: its fields, the impact of the
// change, then the button that applies it, one under another.
export function LinkSelectionBarPanel(props: Omit<ComponentProps<typeof PopoverContent>, 'xstyle'>) {
  return <PopoverContent {...props} xstyle={styles.panel} />
}

const styles = stylex.create({
  panel: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: space.md,
    width: 300,
    padding: space.md,
  },
})
