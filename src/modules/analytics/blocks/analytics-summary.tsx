import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { AiSparkIcon } from '@/components/icons/ai-spark-icon'
import { background, content, radius, space, text } from '@/styles/tokens.stylex'

// A one-sentence summary written by the assistant, marked as such and naming the table rows it cites.
export function AnalyticsSummary({ rows, children }: { rows: readonly number[]; children: ReactNode }) {
  return (
    <figure {...stylex.props(styles.summary)}>
      <AiSparkIcon xstyle={styles.icon} />
      <div {...stylex.props(styles.body)}>
        <blockquote {...stylex.props(styles.sentence)}>{children}</blockquote>
        <figcaption {...stylex.props(styles.caption)}>
          Written by AI from {rows.length === 1 ? 'row' : 'rows'}{' '}
          {new Intl.ListFormat('en').format(rows.map(String))}. Check the numbers in the table.
        </figcaption>
      </div>
    </figure>
  )
}

const styles = stylex.create({
  summary: {
    display: 'flex',
    gap: space.sm,
    margin: 0,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: background.subtle,
  },
  icon: { color: content.secondary },
  body: { display: 'flex', flexDirection: 'column', gap: space.xs, minWidth: 0 },
  sentence: { margin: 0, fontSize: text.md, lineHeight: 1.5, color: content.primary },
  caption: { fontSize: text.sm, color: content.secondary },
})
