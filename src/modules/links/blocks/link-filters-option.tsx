import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Label } from '@/components/ui/label'
import { menu, radius, space } from '@/styles/tokens.stylex'

// A Radio or Checkbox row in a filter pane, lit on hover like a menu item.
export function LinkFiltersOption(props: Omit<ComponentProps<typeof Label>, 'xstyle'>) {
  return <Label {...props} xstyle={styles.option} />
}

const styles = stylex.create({
  option: {
    minHeight: 32,
    paddingInline: space.sm,
    borderRadius: radius.md,
    backgroundColor: { default: 'transparent', ':hover': menu.highlight },
  },
})
