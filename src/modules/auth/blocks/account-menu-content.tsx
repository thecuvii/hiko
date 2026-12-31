import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { MenuContent } from '@/components/ui/menu-content'

// Opens above the trigger, at least as wide as the account row.
export function AccountMenuContent(props: Omit<ComponentProps<typeof MenuContent>, 'xstyle'>) {
  return <MenuContent side="top" align="start" {...props} xstyle={styles.content} />
}

const styles = stylex.create({
  content: { minWidth: 'max(var(--anchor-width), 224px)' },
})
