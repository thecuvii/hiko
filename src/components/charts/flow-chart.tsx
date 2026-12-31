import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { background, chart, content, radius, space, text } from '@/styles/tokens.stylex'
import { focusRing } from '@/styles/focus-ring'
import { formatNumber } from '@/components/ui/format-number'
import { ChartTable } from './chart-table'
import { flowChartLayout } from './flow-chart-layout'

export type FlowNode = { key: string; label: string; value: number }
// Long labels are cut at the end; `clip: 'start'` cuts them at the start instead, so addresses keep their
// distinguishing end, such as a link's path.
export type FlowStage = { key: string; label: string; nodes: readonly FlowNode[]; clip?: 'start' | 'end' }
// A flow from a node in stage `stage` to a node in the next stage.
export type FlowLink = { stage: number; from: string; to: string; value: number }

const width = 1000
const height = flowChartLayout.plotHeight
const nodeWidth = 10
const gap = 10

// How values move through two or three stages, such as source to link. Node heights and band widths are
// proportional to their values; focusing or hovering a node lights its bands. The table view lists every flow.
export function FlowChart({
  stages,
  links,
  label,
  unit,
  view = 'chart',
}: {
  stages: readonly FlowStage[]
  links: readonly FlowLink[]
  label: string
  // Plural and lowercase, such as "clicks".
  unit: string
  view?: 'chart' | 'table'
}) {
  const [active, setActive] = useState<string | null>(null)
  const nameOf = (stage: number, key: string) =>
    stages[stage]?.nodes.find((node) => node.key === key)?.label ?? key
  if (view === 'table')
    return (
      <ChartTable
        caption={label}
        columns={[
          { label: stages.map((stage) => stage.label).join(' to ') },
          { label: unit[0].toUpperCase() + unit.slice(1), numeric: true },
        ]}
        rows={links.map((link) => ({
          key: `${link.stage}:${link.from}:${link.to}`,
          cells: [
            `${nameOf(link.stage, link.from)} to ${nameOf(link.stage + 1, link.to)}`,
            formatNumber(link.value),
          ],
        }))}
      />
    )
  const tallest = Math.max(
    1,
    ...stages.map((stage) => stage.nodes.reduce((sum, node) => sum + node.value, 0)),
  )
  const most = Math.max(1, ...stages.map((stage) => stage.nodes.length))
  const scale = (height - gap * (most - 1)) / tallest
  const columnX = (index: number) =>
    stages.length === 1 ? 0 : (index / (stages.length - 1)) * (width - nodeWidth)
  // Each node's top edge, stacked from the top of its column.
  const layout = stages.map((stage, index) => {
    let y = 0
    return stage.nodes.map((node) => {
      const box = { key: node.key, x: columnX(index), y, height: Math.max(1, node.value * scale) }
      y += box.height + gap
      return box
    })
  })
  const boxOf = (stage: number, key: string) => layout[stage]?.find((box) => box.key === key)
  // Bands leave and enter each node in the order of the nodes they connect to.
  const outgoing = new Map<string, number>()
  const incoming = new Map<string, number>()
  const order = (stage: number, key: string) =>
    stages[stage]?.nodes.findIndex((node) => node.key === key) ?? 0
  const bands = [...links]
    .sort((a, b) => a.stage - b.stage || order(a.stage + 1, a.to) - order(b.stage + 1, b.to))
    .flatMap((link) => {
      const source = boxOf(link.stage, link.from)
      const target = boxOf(link.stage + 1, link.to)
      if (!source || !target || link.value <= 0) return []
      const thickness = link.value * scale
      const sourceKey = `${link.stage}:${link.from}`
      const targetKey = `${link.stage + 1}:${link.to}`
      const y0 = source.y + (outgoing.get(sourceKey) ?? 0)
      const y1 = target.y + (incoming.get(targetKey) ?? 0)
      outgoing.set(sourceKey, (outgoing.get(sourceKey) ?? 0) + thickness)
      incoming.set(targetKey, (incoming.get(targetKey) ?? 0) + thickness)
      const x0 = source.x + nodeWidth
      const x1 = target.x
      const mid = (x0 + x1) / 2
      return [
        {
          key: `${sourceKey}>${link.to}`,
          touches: [sourceKey, targetKey],
          d: `M${x0},${y0} C${mid},${y0} ${mid},${y1} ${x1},${y1} L${x1},${y1 + thickness} C${mid},${y1 + thickness} ${mid},${y0 + thickness} ${x0},${y0 + thickness} Z`,
        },
      ]
    })
  const total = stages[0]?.nodes.reduce((sum, node) => sum + node.value, 0) ?? 0
  return (
    <figure aria-label={`${label}: ${formatNumber(total)} ${unit}`} {...stylex.props(styles.figure)}>
      <div {...stylex.props(styles.headers)}>
        {stages.map((stage, index) => (
          <span
            key={stage.key}
            {...stylex.props(styles.header, styles.left(columnPercent(index, stages.length)))}
          >
            {stage.label}
          </span>
        ))}
      </div>
      <div {...stylex.props(styles.plot(height))}>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          {...stylex.props(styles.svg)}
        >
          {bands.map((band) => (
            <path
              key={band.key}
              d={band.d}
              {...stylex.props(
                styles.band,
                active !== null && (band.touches.includes(active) ? styles.bandActive : styles.bandMuted),
              )}
            />
          ))}
          {layout.flatMap((column, index) =>
            column.map((box) => (
              <rect
                key={`${index}:${box.key}`}
                x={box.x}
                y={box.y}
                width={nodeWidth}
                height={box.height}
                rx={2}
                {...stylex.props(styles.node)}
              />
            )),
          )}
        </svg>
        {stages.flatMap((stage, index) =>
          stage.nodes.map((node) => {
            const box = boxOf(index, node.key)
            if (!box) return null
            const key = `${index}:${node.key}`
            const last = index === stages.length - 1 && stages.length > 1
            // Where this node's clicks go next, largest first, so the keyboard reads the flow and not only totals.
            const onward = links
              .filter((link) => link.stage === index && link.from === node.key)
              .sort((a, b) => b.value - a.value)
              .slice(0, 3)
              .map((link) => `${nameOf(index + 1, link.to)} ${formatNumber(link.value)}`)
            return (
              <button
                key={key}
                type="button"
                aria-label={`${stage.label}: ${node.label}, ${formatNumber(node.value)} ${unit}${onward.length ? `, on to ${onward.join(', ')}` : ''}`}
                onPointerEnter={() => setActive(key)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(key)}
                onBlur={() => setActive(null)}
                {...stylex.props(
                  styles.label,
                  focusRing.inside,
                  last ? styles.labelEnd : styles.labelStart,
                  styles.at(
                    `${((box.y + box.height / 2) / height) * 100}%`,
                    columnPercent(index, stages.length),
                  ),
                )}
              >
                <span
                  title={node.label}
                  {...stylex.props(styles.labelText, stage.clip === 'start' && styles.clipStart)}
                >
                  <bdi>{node.label}</bdi>
                </span>
                <span {...stylex.props(styles.count)}>{formatNumber(node.value)}</span>
              </button>
            )
          }),
        )}
      </div>
    </figure>
  )
}

// Where a column sits across the plot, as a CSS length.
const columnPercent = (index: number, count: number) =>
  count === 1 ? '0%' : `${(index / (count - 1)) * 100}%`

const styles = stylex.create({
  figure: { display: 'flex', flexDirection: 'column', gap: space.sm, margin: 0 },
  headers: { position: 'relative', height: 16, marginInline: 184 },
  header: {
    position: 'absolute',
    top: 0,
    transform: 'translateX(-50%)',
    fontSize: text.xs,
    color: content.tertiary,
    whiteSpace: 'nowrap',
  },
  left: (left: string) => ({ insetInlineStart: left }),
  // The plot leaves room on both sides for the first and last column labels.
  plot: (height: number) => ({ position: 'relative', height, marginInline: 184 }),
  svg: { display: 'block', width: '100%', height: '100%', overflow: 'visible' },
  band: {
    fill: chart.series,
    opacity: 0.18,
    transitionProperty: 'opacity',
    transitionDuration: { default: '120ms', '@media (prefers-reduced-motion: reduce)': '0s' },
  },
  bandActive: { opacity: 0.42 },
  bandMuted: { opacity: 0.06 },
  node: { fill: chart.series },
  label: {
    position: 'absolute',
    display: 'flex',
    alignItems: 'baseline',
    gap: space.xs,
    width: 'max-content',
    maxWidth: 176,
    padding: 2,
    paddingInline: 4,
    borderWidth: 0,
    borderRadius: radius.xs,
    fontFamily: 'inherit',
    fontSize: text.sm,
    color: content.primary,
    cursor: 'default',
    backgroundColor: { default: 'transparent', ':hover': background.subtle },
  },
  // Labels of the first and middle columns sit to their left, the last column's to its right.
  labelStart: { transform: 'translate(calc(-100% - 6px), -50%)' },
  labelEnd: { transform: 'translate(16px, -50%)' },
  at: (top: string, left: string) => ({ top, insetInlineStart: left }),
  labelText: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  // The ellipsis goes where the line starts; the isolated label keeps its own reading order.
  clipStart: { direction: 'rtl' },
  count: { flexShrink: 0, color: content.secondary, fontVariantNumeric: 'tabular-nums' },
})
