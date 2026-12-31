import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { PopoverContent } from '@/components/ui/popover-content'

// Opens beside the sidebar, its foot level with the bell; long lists scroll inside it.
export function InboxContent(props: Omit<ComponentProps<typeof PopoverContent>, 'xstyle'>) {
  return <PopoverContent side="right" align="end" {...props} xstyle={styles.content} />
}

const styles = stylex.create({
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    width: 380,
    maxHeight: 'min(520px, var(--available-height))',
  },
})
