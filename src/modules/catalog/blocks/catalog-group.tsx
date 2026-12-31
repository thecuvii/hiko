import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { content, radius, text } from '@/styles/tokens.stylex'

// A canvas group: a plain title 8px above a dashed region of equal-width example slots.
export function CatalogGroup({
  id,
  title,
  columns,
  slotWidth,
  children,
}: {
  id: string
  title: string
  columns: number
  slotWidth: number
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} {...stylex.props(styles.group)}>
      <h2 id={`${id}-title`} {...stylex.props(styles.title)}>
        {title}
      </h2>
      <div {...stylex.props(styles.region, styles.columns(columns, slotWidth))}>{children}</div>
    </section>
  )
}

const styles = stylex.create({
  group: { breakInside: 'avoid', paddingBottom: 160 },
  title: {
    margin: 0,
    marginBottom: 8,
    color: content.tertiary,
    fontSize: text.lg,
    fontWeight: 500,
    lineHeight: 1.4,
  },
  region: {
    display: 'grid',
    columnGap: 64,
    rowGap: 80,
    alignItems: 'start',
    padding: 64,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: `color-mix(in oklch, ${content.tertiary} 25%, transparent)`,
  },
  columns: (columns: number, width: number) => ({ gridTemplateColumns: `repeat(${columns}, ${width}px)` }),
})
