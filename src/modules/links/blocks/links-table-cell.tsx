import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { TableCell } from '@/components/ui/table-cell'
import { content, text } from '@/styles/tokens.stylex'

// One cell of the links table; each column has its own width and type treatment.
export function LinksTableCell({
  variant = 'default',
  ...props
}: ComponentProps<'td'> & {
  variant?: 'default' | 'check' | 'link' | 'rules' | 'trend' | 'number' | 'health' | 'actions'
}) {
  return <TableCell {...props} xstyle={variants[variant]} />
}

const variants = stylex.create({
  default: {},
  check: { width: 16, paddingInlineEnd: 2 },
  // Takes the remaining width and truncates, so the table always fits its card; two lines with the site icon,
  // so every row and loading row keeps one height.
  link: { width: '100%', maxWidth: 0, minWidth: 280, height: 50 },
  rules: { whiteSpace: 'nowrap', fontSize: text.sm, color: content.secondary },
  // Hugs its sparkline, next to the number it draws.
  trend: { width: 1, paddingInlineEnd: 0 },
  number: { textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontSize: text.sm },
  health: { whiteSpace: 'nowrap', fontSize: text.sm, color: content.secondary },
  actions: { width: 1, paddingBlock: 6, paddingInlineEnd: 4 },
})
