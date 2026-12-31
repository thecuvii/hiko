import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Table } from '@/components/ui/table'

const metadataWidths = [160, 80, 120, 88, 120, 44]

// Link identity takes the remaining room; metadata columns keep one width before and after data arrives.
export function LinksTableGrid({
  selectable = false,
  children,
  ...props
}: Omit<ComponentProps<typeof Table>, 'xstyle'> & { selectable?: boolean }) {
  return (
    <Table {...props} xstyle={styles.table}>
      <colgroup>
        {selectable && <col {...stylex.props(styles.width(40))} />}
        <col />
        {metadataWidths.map((width, index) => (
          <col key={index} {...stylex.props(styles.width(width))} />
        ))}
      </colgroup>
      {children}
    </Table>
  )
}

const styles = stylex.create({
  table: { minWidth: 960, tableLayout: 'fixed' },
  width: (width: number) => ({ width }),
})
