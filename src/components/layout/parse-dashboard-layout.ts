import type { DashboardLayout, DashboardRow } from './dashboard-layout'

// A saved layout read back from untrusted JSON: rows of positive heights and sizes that hold exactly the given
// widgets, each once, with the string settings of those widgets. Anything else reads as null. Each widget
// checks its own settings against the values it offers.
export function parseDashboardLayout(value: unknown, ids: readonly string[]): DashboardLayout | null {
  if (!value || typeof value !== 'object' || !('rows' in value) || !Array.isArray(value.rows)) return null
  const rows: DashboardRow[] = []
  for (const source of value.rows) {
    const row = readRow(source)
    if (!row) return null
    rows.push(row)
  }
  const placed = rows.flatMap((row) => row.widgets.map((widget) => widget.id))
  if (placed.length !== ids.length || !ids.every((id) => placed.includes(id))) return null
  return { rows, settings: 'settings' in value ? readSettings(value.settings, ids) : undefined }
}

function readRow(source: unknown): DashboardRow | null {
  if (!source || typeof source !== 'object' || !('height' in source) || !('widgets' in source)) return null
  const { height, widgets } = source
  if (typeof height !== 'number' || !Number.isFinite(height) || height <= 0) return null
  if (!Array.isArray(widgets) || widgets.length === 0) return null
  const read: DashboardRow['widgets'][number][] = []
  for (const widget of widgets) {
    if (!widget || typeof widget !== 'object' || !('id' in widget) || !('size' in widget)) return null
    if (typeof widget.id !== 'string' || typeof widget.size !== 'number') return null
    if (!Number.isFinite(widget.size) || widget.size <= 0) return null
    read.push({ id: widget.id, size: widget.size })
  }
  return { height, widgets: read }
}

function readSettings(source: unknown, ids: readonly string[]) {
  if (!source || typeof source !== 'object') return undefined
  const settings: Record<string, Record<string, string>> = {}
  for (const [id, values] of Object.entries(source)) {
    if (!ids.includes(id) || !values || typeof values !== 'object') continue
    settings[id] = Object.fromEntries(
      Object.entries(values).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
    )
  }
  return settings
}
