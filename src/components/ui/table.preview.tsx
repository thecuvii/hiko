import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Card } from './card'
import { Checkbox } from './checkbox'
import { Table } from './table'
import { TableBody } from './table-body'
import { TableCell } from './table-cell'
import { TableHead } from './table-head'
import { TableHeader } from './table-header'
import { TableRow } from './table-row'

const rows = [
  { slug: 'launch', destination: 'example.com/launch', clicks: 1204 },
  { slug: 'docs', destination: 'example.com/docs/getting-started', clicks: 87 },
  { slug: 'spring-sale', destination: 'shop.example.com/spring', clicks: 0 },
]

export default function TablePreview() {
  const [selected, setSelected] = useState<string[]>(['docs'])
  return (
    <Card xstyle={styles.card}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Selected</TableHead>
            <TableHead>Short link</TableHead>
            <TableHead>Destination</TableHead>
            <TableHead>Clicks</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.slug} selected={selected.includes(row.slug)}>
              <TableCell>
                <Checkbox
                  aria-label={`Select ${row.slug}`}
                  checked={selected.includes(row.slug)}
                  onCheckedChange={(checked) =>
                    setSelected((current) =>
                      checked ? [...current, row.slug] : current.filter((slug) => slug !== row.slug),
                    )
                  }
                />
              </TableCell>
              <TableCell>{row.slug}</TableCell>
              <TableCell>{row.destination}</TableCell>
              <TableCell>{row.clicks}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

const styles = stylex.create({
  card: { padding: 0, overflow: 'hidden' },
})
