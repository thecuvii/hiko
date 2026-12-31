import * as stylex from '@stylexjs/stylex'
import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ChartTable } from '@/components/charts/chart-table'
import { content, state } from '@/styles/tokens.stylex'
import { focusRing } from '@/styles/focus-ring'

type Status = 'ok' | 'failed' | 'none'
type Segment = { key: string; status: Status; label: string; detail?: string }

const defaultStatusLabels: Record<Status, string> = { ok: 'OK', failed: 'Failed', none: 'No data' }

// One segment per period, oldest first: a short bar when everything was fine, a full-height bar when something
// failed and a low dash when there is nothing to report, so status never relies on color alone. The strip is a
// single tab stop; arrow keys, Home and End move between segments, each announcing its period and status.
export function StatusStrip({
  segments,
  label,
  statusLabels = defaultStatusLabels,
  view = 'chart',
  xstyle,
}: {
  segments: readonly Segment[]
  label: string
  statusLabels?: Record<Status, string>
  view?: 'chart' | 'table'
  xstyle?: stylex.StyleXStyles
}) {
  const [current, setCurrent] = useState(segments.length - 1)
  const describe = (segment: Segment) =>
    `${segment.label}: ${statusLabels[segment.status]}${segment.detail ? `, ${segment.detail}` : ''}`
  if (view === 'table')
    return (
      <ChartTable
        caption={label}
        columns={[{ label: 'Period' }, { label: 'Status' }, { label: 'Detail' }]}
        rows={segments.map((segment) => ({
          key: segment.key,
          cells: [segment.label, statusLabels[segment.status], segment.detail ?? ''],
        }))}
      />
    )
  const counts = { ok: 0, failed: 0, none: 0 }
  for (const segment of segments) counts[segment.status] += 1
  const summary = (['ok', 'failed', 'none'] as const)
    .filter((status) => counts[status] > 0)
    .map((status) => `${counts[status]} ${statusLabels[status].toLowerCase()}`)
    .join(', ')
  const focused = Math.min(current, segments.length - 1)
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const next =
      event.key === 'ArrowLeft'
        ? focused - 1
        : event.key === 'ArrowRight'
          ? focused + 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? segments.length - 1
              : null
    if (next === null || next < 0 || next >= segments.length) return
    event.preventDefault()
    setCurrent(next)
    const target = event.currentTarget.children[next]
    if (target instanceof HTMLElement) target.focus()
  }
  return (
    <div
      role="group"
      aria-label={`${label}: ${summary}`}
      onKeyDown={move}
      {...stylex.props(styles.strip, xstyle)}
    >
      {segments.map((segment, index) => (
        <span
          key={segment.key}
          role="img"
          aria-label={describe(segment)}
          title={describe(segment)}
          tabIndex={index === focused ? 0 : -1}
          onFocus={() => setCurrent(index)}
          {...stylex.props(focusRing.outside, styles.segment)}
        >
          <span {...stylex.props(styles.mark, marks[segment.status])} />
        </span>
      ))}
    </div>
  )
}

const styles = stylex.create({
  strip: {
    display: 'inline-grid',
    gridAutoFlow: 'column',
    gridAutoColumns: 4,
    columnGap: 2,
    alignItems: 'center',
    height: 18,
  },
  segment: { display: 'flex', alignItems: 'center', height: '100%', borderRadius: 1, outlineOffset: 1 },
  mark: { width: '100%', borderRadius: 1 },
})

const marks = stylex.create({
  ok: { height: 10, backgroundColor: state.successForeground, opacity: 0.7 },
  failed: { height: 18, backgroundColor: state.errorText },
  none: { height: 2, backgroundColor: content.disabled },
})
