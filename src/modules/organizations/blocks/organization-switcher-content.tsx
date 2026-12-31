import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { MenuContent } from '@/components/ui/menu-content'

// The switcher's menu, wide enough for long organization names.
export function OrganizationSwitcherContent(props: Omit<ComponentProps<typeof MenuContent>, 'xstyle'>) {
  return <MenuContent {...props} xstyle={styles.content} />
}

const styles = stylex.create({
  content: { minWidth: 240 },
})
