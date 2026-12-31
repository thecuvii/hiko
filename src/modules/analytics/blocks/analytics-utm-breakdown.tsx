import * as stylex from '@stylexjs/stylex'
import { Table } from '@/components/ui/table'
import { Text } from '@/components/ui/text'
import { formatNumber } from '@/components/ui/format-number'
import { focusRing } from '@/styles/focus-ring'
import { background, border, content, primary, radius, space } from '@/styles/tokens.stylex'
import type { AnalyticsItem } from '@/modules/analytics/analytics.schema'
import { Skeleton } from '@/components/ui/skeleton'
import type { ReactNode } from 'react'
import { AnalyticsUtmBody } from './analytics-utm-body'
import { analyticsListLayout } from './analytics-list-layout'

const loadingRows = Array.from(
  { length: analyticsListLayout.visibleRows },
  (_, index) => `utm-loading-row-${index + 1}`,
)

// The same values and click counts in either view; every row is a keyboard-accessible filter.
export function AnalyticsUtmBreakdown({
  items,
  label,
  active,
  view,
  onSelect,
  loading = false,
  message,
}: {
  items: readonly AnalyticsItem[]
  label: string
  active?: string
  view: 'chart' | 'table'
  onSelect: (value: string) => void
  loading?: boolean
  message?: ReactNode
}) {
  const max = Math.max(1, ...items.map((item) => item.visits))
  const button = (item: AnalyticsItem) => (
    <button
      type="button"
      aria-label={`Filter ${label}: ${item.label}`}
      aria-pressed={active === item.value}
      onClick={() => onSelect(item.value)}
      {...stylex.props(styles.button, focusRing.inside)}
    >
      {view === 'chart' && (
        <span
          aria-hidden="true"
          {...stylex.props(styles.bar, styles.width(`${(item.visits / max) * 100}%`))}
        />
      )}
      <span {...stylex.props(styles.label)}>{item.label}</span>
      {view === 'chart' && <span {...stylex.props(styles.count)}>{formatNumber(item.visits)}</span>}
    </button>
  )
  return (
    <AnalyticsUtmBody role="region" aria-label={`${label} clicks`} tabIndex={0}>
      {loading ? (
        <div role="status" aria-label="Loading UTM values" {...stylex.props(styles.list)}>
          {loadingRows.map((key) => (
            <Skeleton key={key} shape="block" height={analyticsListLayout.utmRowHeight} />
          ))}
        </div>
      ) : message ? (
        message
      ) : !items.length ? (
        <Text size="sm">No clicks match these filters in this period.</Text>
      ) : view === 'table' ? (
        <Table aria-label={`${label} clicks`} xstyle={styles.table}>
          <thead>
            <tr>
              <th scope="col" {...stylex.props(styles.cell)}>
                {label}
              </th>
              <th scope="col" {...stylex.props(styles.cell, styles.count)}>
                Clicks
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.value}>
                <td {...stylex.props(styles.cell)}>{button(item)}</td>
                <td {...stylex.props(styles.cell, styles.count)}>{formatNumber(item.visits)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <ol aria-label={`${label} clicks`} {...stylex.props(styles.list)}>
          {items.map((item) => (
            <li key={item.value}>{button(item)}</li>
          ))}
        </ol>
      )}
    </AnalyticsUtmBody>
  )
}

const styles = stylex.create({
  list: { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: space.xs },
  table: { minWidth: 0, tableLayout: 'fixed' },
  cell: {
    paddingBlock: space.xs,
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: border.subtle,
  },
  button: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    width: '100%',
    minHeight: 44,
    paddingBlock: space.sm,
    paddingInline: space.sm,
    boxSizing: 'border-box',
    borderWidth: 0,
    borderRadius: radius.xs,
    cursor: 'pointer',
    font: 'inherit',
    textAlign: 'start',
    overflow: 'hidden',
    color: { default: content.primary, ':is([aria-pressed="true"])': primary.text },
    backgroundColor: {
      default: 'transparent',
      ':hover': background.subtle,
      ':is([aria-pressed="true"])': primary.subtle,
    },
  },
  label: { position: 'relative', minWidth: 0, overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' },
  count: {
    position: 'relative',
    flexShrink: 0,
    width: 80,
    textAlign: 'end',
    fontVariantNumeric: 'tabular-nums',
  },
  bar: { position: 'absolute', insetBlock: 0, insetInlineStart: 0, backgroundColor: background.fill },
  width: (width: string) => ({ width }),
})
