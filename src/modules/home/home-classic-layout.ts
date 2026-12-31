import type { DashboardLayout } from '@/components/layout/dashboard-layout'

// Home as it was first laid out: the recent links across the page, traffic with the latest clicks
// running beside it as a feed, then the movers beside where clicks came from. Without analytics only the first row
// remains. Heights are pixels; sizes are percentages of a row.
export function homeClassicLayout(canReadAnalytics: boolean): DashboardLayout {
  return canReadAnalytics ? classic : linksOnly
}

const links = {
  height: 442,
  widgets: [{ id: 'recent-links', size: 100 }],
}

// Kept as constants, so a viewer still on the preset keeps the same layout from render to render.
const linksOnly: DashboardLayout = { rows: [links] }
const classic: DashboardLayout = {
  rows: [
    links,
    {
      height: 727,
      widgets: [
        { id: 'traffic', size: 66 },
        { id: 'latest-clicks', size: 34 },
      ],
    },
    {
      height: 447,
      widgets: [
        { id: 'movers', size: 50 },
        { id: 'where', size: 50 },
      ],
    },
  ],
}
