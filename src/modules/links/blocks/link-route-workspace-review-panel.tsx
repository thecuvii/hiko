import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { PopoverContent } from '@/components/ui/popover-content'

export function LinkRouteWorkspaceReviewPanel({ xstyle, ...props }: ComponentProps<typeof PopoverContent>) {
  return (
    <PopoverContent
      {...props}
      data-route-workspace-review
      data-link-route-editor
      xstyle={[styles.panel, xstyle]}
    />
  )
}

const styles = stylex.create({
  panel: {
    width: 'min(560px, calc(100vw - 32px))',
    maxWidth: 'calc(100vw - 32px)',
    maxHeight: 'min(560px, 70dvh, var(--available-height))',
    padding: 0,
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
  },
})
