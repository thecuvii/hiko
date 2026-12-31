import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// One step of the import preview, such as Columns or Result: a title with optional details at the end of
// its line, then the step's content.
export function LinkImportSection({
  title,
  details,
  children,
  ...props
}: ComponentProps<'section'> & { title: string; details?: ReactNode }) {
  return (
    <section {...props} {...stylex.props(styles.section)}>
      <div {...stylex.props(styles.header)}>
        <h3 {...stylex.props(styles.title)}>{title}</h3>
        {details}
      </div>
      {children}
    </section>
  )
}

const styles = stylex.create({
  section: { display: 'flex', flexDirection: 'column', gap: space.sm, minWidth: 0 },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    minHeight: 20,
  },
  title: { margin: 0, fontSize: text.sm, fontWeight: 500, color: content.secondary },
})
