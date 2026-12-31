import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { background, content, radius, space, text } from '@/styles/tokens.stylex'
import { focusRing } from '@/styles/focus-ring'
import { formatNumber } from '@/components/ui/format-number'
import { Skeleton } from '@/components/ui/skeleton'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { formatShare } from './format-share'
import { ChartTable } from './chart-table'
import { chartFrame } from './chart-frame'

type Item = { key: string; label: ReactNode; value: number }

// Placeholder rows while loading: label width and bar width, the last one an Other row without a bar.
const loadingRows = [
  [72, '100%'],
  [96, '58%'],
  [64, '30%'],
  [84, '20%'],
  [52, '12%'],
  [44, null],
] as const

// Ranked values with exact counts, their share of the total and a short bar, side by side so each row reads
// as one unit. Bars compare the items with each other, so a lone item goes without one.
// The rest of the total folds into one Other row. Hovering or focusing a row reports it, so a linked view
// can light up the same item. While loading, the same rows stand in as skeletons and the label is announced
// as loading.
export function BarList({
  items,
  total,
  label,
  valueLabel = 'Count',
  otherLabel = 'Other',
  activeKey = null,
  onActiveKeyChange,
  empty,
  view = 'chart',
  loading = false,
}: {
  items: readonly Item[]
  total: number
  label: string
  valueLabel?: string
  otherLabel?: string
  activeKey?: string | null
  onActiveKeyChange?: (key: string | null) => void
  empty?: ReactNode
  view?: 'chart' | 'table'
  loading?: boolean
}) {
  if (loading)
    return (
      <>
        <VisuallyHidden role="status">Loading {label.toLowerCase()}</VisuallyHidden>
        <ul aria-hidden="true" {...stylex.props(styles.list)}>
          {loadingRows.map(([name, bar], index) => (
            <li key={index} {...stylex.props(styles.row)}>
              <Skeleton width={name} />
              <Skeleton width={32} xstyle={styles.end} />
              <Skeleton width={28} xstyle={styles.end} />
              <span {...stylex.props(styles.track)}>{bar && <Skeleton width={bar} height={8} />}</span>
            </li>
          ))}
        </ul>
      </>
    )
  if (items.length === 0) return <>{empty}</>
  const rest = total - items.reduce((sum, item) => sum + item.value, 0)
  const max = Math.max(1, ...items.map((item) => item.value))
  const bars = items.length > 1
  if (view === 'table')
    return (
      <ChartTable
        caption={label}
        columns={[{ label: 'Name' }, { label: valueLabel, numeric: true }, { label: 'Share', numeric: true }]}
        rows={[
          ...items.map((item) => ({
            key: item.key,
            cells: [item.label, formatNumber(item.value), formatShare(item.value, total)],
          })),
          ...(rest > 0
            ? [{ key: '\u0000rest', cells: [otherLabel, formatNumber(rest), formatShare(rest, total)] }]
            : []),
        ]}
      />
    )
  const interactive = Boolean(onActiveKeyChange)
  return (
    <ul aria-label={label} {...stylex.props(styles.list)}>
      {items.map((item) => (
        <li
          key={item.key}
          tabIndex={interactive ? 0 : undefined}
          data-active={item.key === activeKey ? '' : undefined}
          onPointerEnter={() => onActiveKeyChange?.(item.key)}
          onPointerLeave={() => onActiveKeyChange?.(null)}
          onFocus={() => onActiveKeyChange?.(item.key)}
          onBlur={() => onActiveKeyChange?.(null)}
          {...stylex.props(styles.row, interactive && focusRing.inside)}
        >
          <span {...stylex.props(styles.label)}>{item.label}</span>
          <span {...stylex.props(styles.number)}>{formatNumber(item.value)}</span>
          <span {...stylex.props(styles.number, styles.share)}>{formatShare(item.value, total)}</span>
          <span aria-hidden="true" {...stylex.props(styles.track)}>
            {bars && (
              <span
                {...stylex.props(chartFrame.bar, styles.bar, styles.width(`${(item.value / max) * 100}%`))}
              />
            )}
          </span>
        </li>
      ))}
      {rest > 0 && (
        <li {...stylex.props(styles.row, styles.other)}>
          <span {...stylex.props(styles.label)}>{otherLabel}</span>
          <span {...stylex.props(styles.number)}>{formatNumber(rest)}</span>
          <span {...stylex.props(styles.number, styles.share)}>{formatShare(rest, total)}</span>
          <span />
        </li>
      )}
    </ul>
  )
}

const ACTIVE = ':is([data-active])'

const styles = stylex.create({
  // Rows share the list's columns, so counts line up whatever their width. The label takes the room it
  // needs before the bar, and the counts and a short bar follow it, so each row reads as one unit.
  list: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, max-content) auto auto minmax(32px, 1fr)',
    columnGap: space.sm,
    margin: 0,
    padding: 0,
    listStyle: 'none',
  },
  row: {
    gridColumn: '1 / -1',
    display: 'grid',
    gridTemplateColumns: 'subgrid',
    alignItems: 'center',
    minHeight: 30,
    paddingInline: space.sm,
    borderRadius: radius.sm,
    fontSize: text.md,
    outline: 'none',
    backgroundColor: { default: 'transparent', [ACTIVE]: background.subtle },
  },
  other: { color: content.secondary },
  label: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  number: { textAlign: 'right', fontVariantNumeric: 'tabular-nums' },
  share: { color: content.secondary },
  end: { justifySelf: 'end' },
  track: { display: 'flex', alignItems: 'center', maxWidth: 96, height: 8 },
  bar: { height: 6 },
  width: (width: string) => ({ width }),
})
