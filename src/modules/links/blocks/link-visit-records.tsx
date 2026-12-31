import * as stylex from '@stylexjs/stylex'
import { RouteIcon } from '@/components/icons/route-icon'
import { CountryFlag } from '@/components/ui/country-flag'
import { RelativeTime } from '@/components/ui/relative-time'
import { Table } from '@/components/ui/table'
import { TableBody } from '@/components/ui/table-body'
import { TableCell } from '@/components/ui/table-cell'
import { TableHead } from '@/components/ui/table-head'
import { TableHeader } from '@/components/ui/table-header'
import { TableRow } from '@/components/ui/table-row'
import { AnalyticsDimensionIcon } from '@/modules/analytics/blocks/analytics-dimension-icon'
import { AnalyticsReferrerLabel } from '@/modules/analytics/blocks/analytics-referrer-label'
import type { LinkVisit } from '@/modules/links/link-visit'
import { visitDevice } from '@/modules/links/visit-device'
import { LinkVisitIdentity } from './link-visit-identity'
import { LinkVisitRecord } from './link-visit-record'
import { linkVisitLayout } from './link-visit-layout.stylex'

// Keep side-by-side comparisons in wide cards and readable, two-line records in narrow cards.
export function LinkVisitRecords({ rows }: { rows: readonly { key: string; item: LinkVisit }[] }) {
  return (
    <>
      <div {...stylex.props(linkVisitLayout.desktop)}>
        <Table aria-label="Latest visits">
          <TableHeader>
            <TableRow>
              {['Time', 'Country', 'Device', 'Referrer', 'Served by'].map((heading) => (
                <TableHead key={heading}>{heading}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ key, item }) => (
              <TableRow key={key}>
                <TableCell xstyle={styles.nowrap}>
                  <RelativeTime value={item.at} />
                </TableCell>
                <TableCell xstyle={styles.nowrap}>
                  <LinkVisitIdentity icon={<CountryFlag code={item.countryCode} />}>
                    {item.country}
                  </LinkVisitIdentity>
                </TableCell>
                <TableCell>
                  <LinkVisitIdentity
                    icon={
                      <AnalyticsDimensionIcon
                        dimension={item.os ? 'os' : 'device'}
                        value={item.os || item.device}
                      />
                    }
                  >
                    {visitDevice(item)}
                  </LinkVisitIdentity>
                </TableCell>
                <TableCell>
                  <AnalyticsReferrerLabel label={item.referrer} faviconSrc={item.referrerFaviconSrc} />
                </TableCell>
                <TableCell>
                  <LinkVisitIdentity icon={<RouteIcon />}>{item.route}</LinkVisitIdentity>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div {...stylex.props(linkVisitLayout.compact)}>
        <ol aria-label="Latest visits" {...stylex.props(styles.list)}>
          {rows.map(({ key, item }) => (
            <LinkVisitRecord key={key} visit={item} />
          ))}
        </ol>
      </div>
    </>
  )
}

const styles = stylex.create({
  nowrap: { whiteSpace: 'nowrap' },
  list: { margin: 0, padding: 0, listStyle: 'none', minWidth: 0 },
})
