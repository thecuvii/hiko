import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, font, text } from '@/styles/tokens.stylex'

// One source column pointing at the field it fills; put the field's select, with a
// LinkImportFieldTrigger, inside. The setting variant names a choice that applies to every row instead.
export function LinkImportColumn({
  name,
  variant = 'column',
  children,
  ...props
}: ComponentProps<'li'> & { name: string; variant?: 'column' | 'setting' }) {
  return (
    <li {...props} {...stylex.props(styles.column)}>
      <span title={name} {...stylex.props(styles.name, variant === 'column' && styles.source)}>
        {name}
      </span>
      <span aria-hidden="true" {...stylex.props(styles.arrow)}>
        →
      </span>
      {children}
    </li>
  )
}

const styles = stylex.create({
  column: { display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 },
  name: {
    flexGrow: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: text.sm,
    color: content.secondary,
  },
  source: { fontFamily: font.mono, color: content.primary },
  arrow: { color: content.tertiary },
})
