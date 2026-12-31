import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { ClickIcon } from '@/components/icons/click-icon'
import { CountryIcon } from '@/components/icons/country-icon'
import { LinksIcon } from '@/components/icons/links-icon'
import { MoversIcon } from '@/components/icons/movers-icon'
import type { DashboardWidget } from '@/components/layout/dashboard-widget'
import { HomeLatestClicks } from './home-latest-clicks'
import { HomeMovers } from './home-movers'
import { HomeRecentLinks } from './home-recent-links'
import { HomeTraffic } from './home-traffic'
import { HomeWhere } from './home-where'

// Home's widgets, in reading order; the layout decides where each goes. Minimums are the smallest boxes their
// most compact tiers work in.
export const homeWidgets: readonly DashboardWidget[] = [
  {
    id: 'recent-links',
    title: 'Recent links',
    icon: <LinksIcon />,
    minimums: { width: 320, height: 240 },
    element: <HomeRecentLinks />,
  },
  {
    id: 'traffic',
    title: 'Traffic',
    icon: <AnalyticsIcon />,
    minimums: { width: 480, height: 360 },
    element: <HomeTraffic />,
  },
  {
    id: 'latest-clicks',
    title: 'Latest clicks',
    icon: <ClickIcon />,
    minimums: { width: 320, height: 200 },
    element: <HomeLatestClicks />,
  },
  {
    id: 'movers',
    title: 'Movers',
    icon: <MoversIcon />,
    minimums: { width: 300, height: 240 },
    element: <HomeMovers />,
  },
  {
    id: 'where',
    title: 'Where',
    icon: <CountryIcon />,
    minimums: { width: 300, height: 280 },
    element: <HomeWhere />,
  },
]
