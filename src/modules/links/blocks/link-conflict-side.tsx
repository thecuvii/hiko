import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// One side of a conflict under a small title, usually LinkChanges.
export function LinkConflictSide({
  title,
  children,
  ...props
}: ComponentProps<'section'> & { title: ReactNode }) {
  return (
    <section {...props} {...stylex.props(styles.side)}>
      <h3 {...stylex.props(styles.title)}>{title}</h3>
      {children}
    </section>
  )
}

const styles = stylex.create({
  side: { display: 'flex', flexDirection: 'column', gap: space.sm, minWidth: 0 },
  title: {
    margin: 0,
    fontSize: text.xs,
    fontWeight: 600,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: content.tertiary,
  },
})
