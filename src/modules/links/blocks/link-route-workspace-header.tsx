import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { RouteIcon } from '@/components/icons/route-icon'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogTitle } from '@/components/ui/dialog-title'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { border, content, space, text } from '@/styles/tokens.stylex'

export function LinkRouteWorkspaceHeader({
  label,
  status,
  actions,
}: {
  label: string
  status: string
  actions?: ReactNode
}) {
  return (
    <header {...stylex.props(styles.header)}>
      <div {...stylex.props(styles.identity)}>
        <span {...stylex.props(styles.icon)}>
          <RouteIcon />
        </span>
        <DialogTitle>Route</DialogTitle>
        <div title={label} {...stylex.props(styles.address)}>
          <DialogDescription render={<span />}>{label}</DialogDescription>
        </div>
      </div>
      <div {...stylex.props(styles.right)}>
        <span role="status" {...stylex.props(styles.status)}>
          {status}
        </span>
        {actions && <div {...stylex.props(styles.actions)}>{actions}</div>}
      </div>
    </header>
  )
}

const styles = stylex.create({
  header: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'center',
    columnGap: space.md,
    rowGap: space.sm,
    minHeight: 56,
    boxSizing: 'border-box',
    paddingBlock: space.sm,
    paddingInlineStart: space.lg,
    paddingInlineEnd: { default: 56, [breakpoints.phone]: space.lg },
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: border.subtle,
    flexShrink: 0,
    minWidth: 0,
  },
  identity: { display: 'flex', alignItems: 'center', gap: space.sm, minWidth: 0, maxWidth: 320 },
  icon: { display: 'flex', flexShrink: 0, color: content.secondary },
  address: {
    minWidth: 0,
    maxWidth: 240,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    fontSize: text.sm,
  },
  right: {
    display: { default: 'flex', [breakpoints.phone]: 'contents' },
    alignItems: 'center',
    gap: space.md,
  },
  status: {
    gridColumn: 2,
    gridRow: 1,
    paddingInlineEnd: { default: 0, [breakpoints.phone]: 40 },
    color: content.secondary,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    fontSize: text.sm,
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gridColumn: '1 / -1',
    gridRow: 2,
    minWidth: 0,
  },
})
