import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { DialogContent } from '@/components/ui/dialog-content'

// The import dialog, wide enough for column mapping and per-row fixes side by side.
export function LinkImportDialogContent(props: Omit<ComponentProps<typeof DialogContent>, 'xstyle'>) {
  return <DialogContent {...props} xstyle={styles.content} />
}

const styles = stylex.create({
  content: { width: 'min(720px, calc(100vw - 32px))' },
})
