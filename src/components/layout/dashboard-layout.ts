// Widgets in rows, top to bottom, and each widget's settings by id, so settings go wherever their widget does.
// Each row is as tall as its height in pixels and holds its widgets side by side, left to right, each taking its
// size in percent of the width.
export type DashboardLayout = {
  rows: readonly DashboardRow[]
  settings?: Readonly<Record<string, Readonly<Record<string, string>>>>
}

export type DashboardRow = { height: number; widgets: readonly { id: string; size: number }[] }

// The tallest a row may be made, in pixels.
export const dashboardTallestRow = 1600
