import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Tabs } from '@/components/ui/tabs'
import { space } from '@/styles/tokens.stylex'

// Views of one part of a link's page that take turns in one place: a LinkDetailTabsList, then TabsPanels, at
// the spacing of the section around them.
export function LinkDetailTabs(props: Omit<ComponentProps<typeof Tabs>, 'xstyle'>) {
  return <Tabs {...props} xstyle={styles.tabs} />
}

const styles = stylex.create({
  tabs: { gap: space.md },
})
