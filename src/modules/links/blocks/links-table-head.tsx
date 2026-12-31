import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { TableHead } from '@/components/ui/table-head'

// A links table heading, aligned with the cells of its column.
export function LinksTableHead({
  variant = 'default',
  ...props
}: ComponentProps<'th'> & { variant?: 'default' | 'check' | 'trend' | 'number' }) {
  return <TableHead {...props} xstyle={variants[variant]} />
}

const variants = stylex.create({
  default: {},
  check: { width: 16, paddingInlineEnd: 2 },
  trend: { width: 1, paddingInlineEnd: 0 },
  number: { textAlign: 'right' },
})
