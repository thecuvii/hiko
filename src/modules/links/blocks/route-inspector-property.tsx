import type { ReactNode } from 'react'
import * as stylex from '@stylexjs/stylex'
import { background, content, radius, text } from '@/styles/tokens.stylex'

export function RouteInspectorProperty({
  icon,
  label,
  children,
}: {
  icon: ReactNode
  label: string
  children: ReactNode
}) {
  return (
    <dl {...stylex.props(styles.property)}>
      <dt {...stylex.props(styles.term)}>
        <span aria-hidden="true" {...stylex.props(styles.icon)}>
          {icon}
        </span>
        <span>{label}</span>
      </dt>
      <dd {...stylex.props(styles.value)}>{children}</dd>
    </dl>
  )
}

const styles = stylex.create({
  property: {
    display: 'grid',
    gridTemplateColumns: '120px minmax(0, 1fr)',
    alignItems: 'start',
    gap: 12,
    margin: 0,
    minWidth: 0,
  },
  term: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minHeight: 28,
    fontSize: text.sm,
    lineHeight: 1.5,
    color: content.secondary,
  },
  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 28,
    flexShrink: 0,
    borderRadius: radius.sm,
    backgroundColor: background.subtle,
  },
  value: {
    margin: 0,
    paddingBlock: 4,
    minWidth: 0,
    fontSize: text.md,
    lineHeight: 1.5,
    color: content.primary,
    overflowWrap: 'anywhere',
  },
})
