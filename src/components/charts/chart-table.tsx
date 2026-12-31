import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { space, text } from '@/styles/tokens.stylex'
import { visuallyHidden } from '@/styles/visually-hidden'
import { Table } from '@/components/ui/table'
import { TableBody } from '@/components/ui/table-body'
import { TableCell } from '@/components/ui/table-cell'
import { TableHead } from '@/components/ui/table-head'
import { TableHeader } from '@/components/ui/table-header'
import { TableRow } from '@/components/ui/table-row'

// The table view every chart offers: the same numbers as plain rows, each led by its name.
export function ChartTable({
  caption,
  columns,
  rows,
}: {
  caption: string
  // A nowrap column keeps short values such as dates on one line.
  columns: ReadonlyArray<{ label: string; numeric?: boolean; nowrap?: boolean }>
  rows: ReadonlyArray<{ key: string; cells: readonly ReactNode[] }>
}) {
  return (
    <Table xstyle={styles.table}>
      <caption {...stylex.props(visuallyHidden.root)}>{caption}</caption>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column.label} scope="col" xstyle={[styles.cell, column.numeric && styles.number]}>
              {column.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.key}>
            {row.cells.map((cell, index) =>
              index === 0 ? (
                <TableHead
                  key={index}
                  scope="row"
                  xstyle={[styles.cell, styles.rowHead, columns[0]?.nowrap && styles.nowrap]}
                >
                  {cell}
                </TableHead>
              ) : (
                <TableCell
                  key={index}
                  xstyle={[
                    styles.cell,
                    columns[index]?.numeric && styles.number,
                    columns[index]?.nowrap && styles.nowrap,
                  ]}
                >
                  {cell}
                </TableCell>
              ),
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

const styles = stylex.create({
  table: { minWidth: 0, fontSize: text.sm },
  cell: {
    height: 32,
    paddingBlock: space.xs,
    paddingInline: { default: space.sm, ':first-child': space.sm, ':last-child': space.sm },
  },
  rowHead: { fontWeight: 400, backgroundColor: 'transparent', whiteSpace: 'normal' },
  // Numbers never break across lines.
  number: { textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  nowrap: { whiteSpace: 'nowrap' },
})
