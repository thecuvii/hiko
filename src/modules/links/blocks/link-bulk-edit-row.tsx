import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { border, content, space, text } from '@/styles/tokens.stylex'

// Complete URLs wrap rather than truncate: the review must expose every path, query and fragment.
export function LinkBulkEditRow({
  address,
  before,
  after,
  afterLabel = 'After',
  status,
  ...props
}: ComponentProps<'article'> & {
  address: string
  before: string
  after?: string
  afterLabel?: string
  status: ReactNode
}) {
  return (
    <article {...props} {...stylex.props(styles.row)}>
      <strong>{address}</strong>
      {status}
      <dl {...stylex.props(styles.values)}>
        <dt {...stylex.props(styles.label)}>Before</dt>
        <dd {...stylex.props(styles.url)}>{before}</dd>
        {after !== undefined && (
          <>
            <dt {...stylex.props(styles.label)}>{afterLabel}</dt>
            <dd {...stylex.props(styles.url)}>{after}</dd>
          </>
        )}
      </dl>
    </article>
  )
}

const styles = stylex.create({
  row: {
    minWidth: 0,
    overflowWrap: 'anywhere',
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    paddingBlock: space.md,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: border.subtle,
    fontSize: text.sm,
  },
  values: { display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', gap: space.sm, margin: 0 },
  label: { color: content.secondary },
  url: { margin: 0, whiteSpace: 'pre-wrap' },
})
