import { useId, type ReactNode } from 'react'
import * as stylex from '@stylexjs/stylex'
import { border, content, text } from '@/styles/tokens.stylex'

export function RouteInspectorSection({
  title,
  description,
  children,
}: {
  title: string
  description?: ReactNode
  children: ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} {...stylex.props(styles.section)}>
      <div {...stylex.props(styles.heading)}>
        <h4 id={id} {...stylex.props(styles.title)}>
          {title}
        </h4>
        <span aria-hidden="true" {...stylex.props(styles.rule)} />
      </div>
      {description && <p {...stylex.props(styles.description)}>{description}</p>}
      <div {...stylex.props(styles.content)}>{children}</div>
    </section>
  )
}

const styles = stylex.create({
  section: { display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 },
  heading: { display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 },
  title: { margin: 0, fontSize: text.sm, fontWeight: 500, lineHeight: 1.5, color: content.secondary },
  rule: { flex: '1', minWidth: 16, height: 1, backgroundColor: border.subtle },
  description: {
    margin: 0,
    fontSize: text.sm,
    lineHeight: 1.5,
    color: content.secondary,
    textWrap: 'pretty',
  },
  content: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 },
})
