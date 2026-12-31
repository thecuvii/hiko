import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { space } from '@/styles/tokens.stylex'

// The part of a LinkStackSheet between its header and footer; it scrolls when the sheet's content is taller.
export function LinkStackSheetBody({ children }: { children: ReactNode }) {
  return (
    <ScrollArea xstyle={styles.region} contentXstyle={styles.body}>
      {children}
    </ScrollArea>
  )
}

const styles = stylex.create({
  region: {
    flex: '1',
    // The sheet caps its height without setting one, so the viewport's full height resolves against this
    // grid area rather than collapsing to its content.
    display: 'grid',
    gridTemplateRows: 'minmax(0, 1fr)',
    // Room for focus rings at the scrolling edge.
    marginInline: -4,
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.lg,
    paddingInline: 4,
  },
})
