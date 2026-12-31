import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { DialogContent } from '@/components/ui/dialog-content'

export function LinkBulkEditContent(props: Omit<ComponentProps<typeof DialogContent>, 'xstyle'>) {
  return <DialogContent {...props} xstyle={styles.content} />
}

const styles = stylex.create({ content: { width: 'min(760px, calc(100vw - 32px))' } })
