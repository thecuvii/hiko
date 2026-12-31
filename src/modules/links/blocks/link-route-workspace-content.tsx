import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { DialogContent } from '@/components/ui/dialog-content'
import { radius, space } from '@/styles/tokens.stylex'

// The expanded route keeps standard dialog materials with a compact, single-row header.
export function LinkRouteWorkspaceContent(props: ComponentProps<typeof DialogContent>) {
  return <DialogContent {...props} xstyle={styles.workspace} closeXstyle={styles.close} />
}

const styles = stylex.create({
  workspace: {
    width: { default: 'calc(100vw - 32px)', '@media (max-width: 640px)': '100vw' },
    height: { default: 'calc(100dvh - 32px)', '@media (max-width: 640px)': '100dvh' },
    maxHeight: '100dvh',
    padding: 0,
    gap: 0,
    overflowX: 'hidden',
    overflowY: 'hidden',
    borderRadius: { default: radius.lg, '@media (max-width: 640px)': 0 },
  },
  close: { position: 'absolute', top: 14, insetInlineEnd: space.lg },
})
