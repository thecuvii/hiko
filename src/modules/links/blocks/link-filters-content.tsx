import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { PopoverContent } from '@/components/ui/popover-content'

// The filters popover; LinkFiltersPanel fills it edge to edge.
export function LinkFiltersContent(props: Omit<ComponentProps<typeof PopoverContent>, 'xstyle'>) {
  return <PopoverContent {...props} xstyle={styles.content} />
}

const styles = stylex.create({
  content: { width: 'min(440px, calc(100vw - 32px))', padding: 0, overflowY: 'hidden' },
})
