import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { ListItem } from '@/components/ui/list-item'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { ListItemMedia } from '@/components/ui/list-item-media'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { RelativeTime } from '@/components/ui/relative-time'
import { content, space, text } from '@/styles/tokens.stylex'

// Action and time form the first layer; actor and the optional target form the supporting layer.
export function AuditEntryRow({
  icon,
  action,
  actor,
  at,
  target,
}: {
  icon: ReactNode
  action: ReactNode
  actor: string
  at: number
  target?: ReactNode
}) {
  return (
    <ListItem>
      <ListItemMedia variant="icon">{icon}</ListItemMedia>
      <ListItemContent>
        <ListItemTitle xstyle={styles.heading}>
          <span {...stylex.props(styles.action)}>{action}</span>
          <RelativeTime value={at} {...stylex.props(styles.time)} />
        </ListItemTitle>
        <ListItemDescription xstyle={styles.context}>
          <span {...stylex.props(styles.actor)}>By {actor}</span>
          {target && (
            <>
              <span aria-hidden="true">·</span>
              <span {...stylex.props(styles.target)}>{target}</span>
            </>
          )}
        </ListItemDescription>
      </ListItemContent>
    </ListItem>
  )
}

const styles = stylex.create({
  heading: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'baseline',
    columnGap: space.md,
    minWidth: 0,
  },
  action: { minWidth: 0, overflowWrap: 'anywhere' },
  time: {
    color: content.tertiary,
    fontSize: text.sm,
    fontWeight: 400,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
    textAlign: 'right',
  },
  context: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: space.xs,
    rowGap: 0,
    minWidth: 0,
  },
  actor: { minWidth: 0, maxWidth: '100%', overflowWrap: 'anywhere' },
  target: { minWidth: 0, maxWidth: '100%', overflowWrap: 'anywhere' },
})
