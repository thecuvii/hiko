import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { MenuContent } from '@/components/ui/menu-content'

// A menu of a link's actions or rules, wide enough that its labels never wrap.
export function LinkMenuContent(props: Omit<ComponentProps<typeof MenuContent>, 'xstyle'>) {
  return <MenuContent {...props} xstyle={styles.content} />
}

const styles = stylex.create({
  content: { minWidth: 180 },
})
