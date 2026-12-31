import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { TabsList } from '@/components/ui/tabs-list'

// The tabs of a LinkDetailTabs, only as wide as their labels.
export function LinkDetailTabsList(props: Omit<ComponentProps<typeof TabsList>, 'xstyle'>) {
  return <TabsList {...props} xstyle={styles.list} />
}

const styles = stylex.create({
  list: { width: 'fit-content' },
})
