import type { FlowRow } from './analytics.service.server'

const other = '\u0000other'

// The provider has already folded the complete window; keep Other after the five named values.
const fold = (totals: Map<string | null, number>, label: (value: string) => string) => {
  const ranked = [...totals]
    .flatMap(([value, visits]) => (value === null ? [] : [{ value, visits }]))
    .sort((a, b) => b.visits - a.visits)
  const nodes = ranked.map(({ value, visits }) => ({ key: value, label: label(value), value: visits }))
  const remaining = totals.get(null)
  if (remaining !== undefined) nodes.push({ key: other, label: 'Other', value: remaining })
  return { nodes, keyOf: (value: string | null) => value ?? other }
}

const sum = (rows: readonly FlowRow[], key: (row: FlowRow) => string | null) => {
  const totals = new Map<string | null, number>()
  for (const row of rows) totals.set(key(row), (totals.get(key(row)) ?? 0) + row.visits)
  return totals
}

// Builds the flow stages (source, link and an optional third) and the bands between them.
export const foldFlow = (
  rows: readonly FlowRow[],
  third: { key: string; label: string } | null,
  labels: {
    source: (value: string) => string
    link: (value: string) => string
    third: (value: string) => string
  },
) => {
  const sources = fold(
    sum(rows, (row) => row.source),
    labels.source,
  )
  const links = fold(
    sum(rows, (row) => row.linkId),
    labels.link,
  )
  const thirds = third
    ? fold(
        sum(rows, (row) => row.third),
        labels.third,
      )
    : null
  const bands = new Map<string, { stage: number; from: string; to: string; value: number }>()
  const add = (stage: number, from: string, to: string, value: number) => {
    const key = `${stage}\u0000${from}\u0000${to}`
    const band = bands.get(key) ?? { stage, from, to, value: 0 }
    band.value += value
    bands.set(key, band)
  }
  for (const row of rows) {
    add(0, sources.keyOf(row.source), links.keyOf(row.linkId), row.visits)
    if (thirds) add(1, links.keyOf(row.linkId), thirds.keyOf(row.third), row.visits)
  }
  return {
    stages: [
      { key: 'source', label: 'Source', nodes: sources.nodes },
      { key: 'link', label: 'Link', nodes: links.nodes, clip: 'start' as const },
      ...(third && thirds ? [{ key: third.key, label: third.label, nodes: thirds.nodes }] : []),
    ],
    links: [...bands.values()],
  }
}
