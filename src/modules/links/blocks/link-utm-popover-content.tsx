import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { PopoverContent } from '@/components/ui/popover-content'
import { space } from '@/styles/tokens.stylex'

// The popover a UTM chip opens; the UTM form or parameter list inside sets its width.
export function LinkUtmPopoverContent(props: Omit<ComponentProps<typeof PopoverContent>, 'xstyle'>) {
  return <PopoverContent {...props} xstyle={styles.content} />
}

const styles = stylex.create({
  content: { padding: space.md },
})
