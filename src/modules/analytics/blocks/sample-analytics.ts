import { dimensionLabel } from '@/modules/analytics/dimension-label'
import { directReferrer } from '@/modules/analytics/referrer-host'

// Clearly fake report data for block previews only.
export const sampleAnalytics = {
  series: Array.from({ length: 14 }, (_, index) => {
    const visits = index === 4 ? 0 : Math.round(40 + 30 * Math.sin(index / 2) + index * 6)
    return {
      bucket: `2026-01-${String(index + 1).padStart(2, '0')}`,
      visits,
      visitors: Math.round(visits * 0.6),
    }
  }),
  referrers: [
    { value: 'news.example.com', label: 'news.example.com', visits: 412 },
    { value: 'search.example.org', label: 'search.example.org', visits: 230 },
    { value: 'mail.example.net', label: 'mail.example.net', visits: 96 },
    { value: directReferrer, label: dimensionLabel('referrer', directReferrer), visits: 41 },
  ],
}
