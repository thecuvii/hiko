import * as stylex from '@stylexjs/stylex'
import { Skeleton } from '@/components/ui/skeleton'
import { Table } from '@/components/ui/table'
import { TableBody } from '@/components/ui/table-body'
import { TableCell } from '@/components/ui/table-cell'
import { TableHead } from '@/components/ui/table-head'
import { TableHeader } from '@/components/ui/table-header'
import { TableRow } from '@/components/ui/table-row'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { linkVisitLayout } from './link-visit-layout.stylex'

const headings = ['Time', 'Country', 'Device', 'Referrer', 'Served by']
const rows = [0, 1, 2, 3, 4, 5, 6]
const widths = [64, 96, 120, 140, 88]

// Loading follows the same table or two-line layout as the visit records in this card.
export function LinkEventsSkeleton() {
  return (
    <>
      <VisuallyHidden role="status">Loading visits</VisuallyHidden>
      <div {...stylex.props(linkVisitLayout.desktop)}>
        <Table aria-hidden="true">
          <TableHeader>
            <TableRow>
              {headings.map((heading) => (
                <TableHead key={heading}>{heading}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row}>
                {widths.map((width, index) => (
                  <TableCell key={width}>
                    <span {...stylex.props(styles.line)}>
                      {index === 3 && <Skeleton shape="block" width={16} height={16} />}
                      <Skeleton width={width} />
                    </span>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div aria-hidden="true" {...stylex.props(linkVisitLayout.compact)}>
        {rows.map((row) => (
          <div key={row} {...stylex.props(linkVisitLayout.row)}>
            <div {...stylex.props(linkVisitLayout.primary)}>
              <span {...stylex.props(styles.source)}>
                <Skeleton shape="block" width={16} height={16} />
                <Skeleton width={row % 2 ? '70%' : '55%'} />
              </span>
              <Skeleton width={76} />
            </div>
            <div {...stylex.props(linkVisitLayout.context)}>
              <Skeleton shape="block" width={20} height={20} />
              <Skeleton width="35%" />
              <Skeleton width="30%" />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

const styles = stylex.create({
  line: { display: 'flex', alignItems: 'center', gap: 4, height: '1lh' },
  source: { display: 'flex', alignItems: 'center', gap: 4, flex: '1', minWidth: 0 },
})
