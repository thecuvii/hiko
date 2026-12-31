import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// The bar's title, such as "2 changes", with a quiet note at the end of the row.
export function LinkSaveBarHeader({
  note,
  children,
  ...props
}: ComponentProps<'div'> & { note?: ReactNode }) {
  return (
    <div {...props} {...stylex.props(styles.header)}>
      <h2 {...stylex.props(styles.title)}>{children}</h2>
      {note && <span {...stylex.props(styles.note)}>{note}</span>}
    </div>
  )
}

const styles = stylex.create({
  header: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: space.lg,
    rowGap: space.xs,
  },
  title: { margin: 0, fontSize: text.md, fontWeight: 600, color: content.primary },
  note: { fontSize: text.sm, color: content.secondary },
})
