import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { ChevronRightIcon } from '@/components/icons/chevron-right-icon'
import { Button } from '@/components/ui/button'
import { border, content, text } from '@/styles/tokens.stylex'

function destinationLabel(destination: string) {
  try {
    const url = new URL(destination.trim())
    return `${url.host}${url.pathname}${url.search}${url.hash}`
  } catch {
    return destination.trim() || 'Destination not set'
  }
}

export function RouteInspectorNavigation({
  items,
  editable,
  onSelect,
}: {
  items: readonly { id: string; label: ReactNode; description: string; destination: string }[]
  editable: boolean
  onSelect: (id: string) => void
}) {
  return (
    <div {...stylex.props(styles.rows)}>
      {items.map((item) => (
        <Button
          key={item.id}
          variant="ghost"
          aria-label={`${editable ? 'Edit' : 'View'} ${item.description}`}
          onClick={() => onSelect(item.id)}
          xstyle={styles.row}
        >
          <span {...stylex.props(styles.copy)}>
            <span {...stylex.props(styles.label)}>{item.label}</span>
            <span title={item.destination} {...stylex.props(styles.destination)}>
              {destinationLabel(item.destination)}
            </span>
          </span>
          <span {...stylex.props(styles.action)}>
            {editable ? 'Edit' : 'View'}
            <ChevronRightIcon />
          </span>
        </Button>
      ))}
    </div>
  )
}

const styles = stylex.create({
  rows: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  row: {
    width: '100%',
    height: 'auto',
    minHeight: 58,
    justifyContent: 'space-between',
    gap: 12,
    paddingBlock: 10,
    paddingInline: 0,
    borderRadius: 0,
    boxShadow: `inset 0 -1px 0 ${border.subtle}`,
    textAlign: 'start',
  },
  copy: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    color: content.primary,
    fontSize: text.md,
    fontWeight: 500,
    lineHeight: '18px',
  },
  destination: {
    color: content.secondary,
    fontSize: text.sm,
    lineHeight: '16px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  action: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    color: content.tertiary,
    fontSize: text.sm,
  },
})
