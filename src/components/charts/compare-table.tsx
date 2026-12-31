import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { content, primary, space, text } from '@/styles/tokens.stylex'
import { visuallyHidden } from '@/styles/visually-hidden'
import { Table } from '@/components/ui/table'
import { TableBody } from '@/components/ui/table-body'
import { TableCell } from '@/components/ui/table-cell'
import { TableHead } from '@/components/ui/table-head'
import { TableHeader } from '@/components/ui/table-header'
import { TableRow } from '@/components/ui/table-row'
import { formatNumber } from '@/components/ui/format-number'
import { formatDifference } from './format-difference'
import { chartFrame } from './chart-frame'

type Row = { key: string; dimension: string; value: ReactNode; selected: number; baseline: number }

// Two periods side by side per value, in the order given, with the signed difference and a bar scaled
// to the largest difference. The sign carries the direction; color only repeats it.
export function CompareTable({
  rows,
  caption,
  selectedLabel = 'Selected',
  baselineLabel = 'Baseline',
  highlighted = [],
}: {
  rows: readonly Row[]
  caption: string
  selectedLabel?: string
  baselineLabel?: string
  // Rows to set apart, such as the rows a summary cites; each row is numbered so text can refer to it.
  highlighted?: readonly string[]
}) {
  const max = Math.max(1, ...rows.map((row) => Math.abs(row.selected - row.baseline)))
  return (
    <Table xstyle={styles.table}>
      <caption {...stylex.props(visuallyHidden.root)}>{caption}</caption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col" xstyle={[styles.cell, styles.number, styles.index]}>
            #
          </TableHead>
          <TableHead scope="col" xstyle={styles.cell}>
            Dimension
          </TableHead>
          <TableHead scope="col" xstyle={styles.cell}>
            Value
          </TableHead>
          <TableHead scope="col" xstyle={[styles.cell, styles.number]}>
            {selectedLabel}
          </TableHead>
          <TableHead scope="col" xstyle={[styles.cell, styles.number]}>
            {baselineLabel}
          </TableHead>
          <TableHead scope="col" xstyle={[styles.cell, styles.number]}>
            Difference
          </TableHead>
          <TableHead aria-hidden="true" xstyle={[styles.cell, styles.barColumn]} />
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => {
          const difference = row.selected - row.baseline
          return (
            <TableRow
              key={row.key}
              selected={highlighted.includes(row.key)}
              xstyle={highlighted.includes(row.key) && styles.cited}
            >
              <TableCell
                xstyle={[
                  styles.cell,
                  styles.number,
                  styles.index,
                  highlighted.includes(row.key) && styles.citedIndex,
                ]}
              >
                {index + 1}
              </TableCell>
              <TableCell xstyle={[styles.cell, styles.dimension]}>{row.dimension}</TableCell>
              <TableHead scope="row" xstyle={[styles.cell, styles.value]}>
                {row.value}
              </TableHead>
              <TableCell xstyle={[styles.cell, styles.number]}>{formatNumber(row.selected)}</TableCell>
              <TableCell xstyle={[styles.cell, styles.number, styles.muted]}>
                {formatNumber(row.baseline)}
              </TableCell>
              <TableCell xstyle={[styles.cell, styles.number]}>{formatDifference(difference)}</TableCell>
              <TableCell aria-hidden="true" xstyle={[styles.cell, styles.barColumn]}>
                {difference !== 0 && (
                  <span
                    {...stylex.props(
                      chartFrame.bar,
                      styles.bar,
                      difference < 0 && styles.decrease,
                      styles.width(`${(Math.abs(difference) / max) * 100}%`),
                    )}
                  />
                )}
              </TableCell>
            </TableRow>
          )
        })}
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
  dimension: { color: content.secondary, whiteSpace: 'nowrap' },
  value: { fontWeight: 400, backgroundColor: 'transparent' },
  number: { textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  muted: { color: content.secondary },
  index: { width: 28, color: content.tertiary },
  // Rows a summary cites: a brand tint and a bold number, so the table and the sentence line up.
  cited: { backgroundColor: primary.subtle },
  citedIndex: { fontWeight: 600, color: content.primary },
  barColumn: { width: '28%' },
  bar: { display: 'block', height: 6 },
  decrease: { backgroundColor: content.tertiary },
  width: (width: string) => ({ width }),
})
