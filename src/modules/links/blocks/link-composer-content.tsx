import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { DialogContent } from '@/components/ui/dialog-content'

// The composer's dialog panel, wide enough for the form beside its live preview. Its sheets draw their own
// surfaces, so the panel itself is bare and lets the sheets behind peek above it.
export function LinkComposerContent(
  props: Omit<ComponentProps<typeof DialogContent>, 'xstyle' | 'closeXstyle'>,
) {
  return <DialogContent {...props} xstyle={styles.content} closeXstyle={styles.close} />
}

const styles = stylex.create({
  content: {
    width: 'min(880px, calc(100vw - 32px))',
    overflowY: 'visible',
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    boxShadow: 'none',
  },
  // Above the sheets, aligned with the front sheet's header inside its 1px edge.
  close: { zIndex: 10, marginTop: 1, marginInlineEnd: 1 },
})
