import type { AnalyticsDimension } from './analytics-dimensions'

// How each dimension reads as an active filter and as a breakdown card.
export const analyticsDimensionTitles: Record<AnalyticsDimension, { filter: string; breakdown: string }> = {
  linkId: { filter: 'Link', breakdown: 'Top links' },
  referrer: { filter: 'Referrer', breakdown: 'Referrers' },
  country: { filter: 'Country', breakdown: 'Countries' },
  device: { filter: 'Device', breakdown: 'Devices' },
  browser: { filter: 'Browser', breakdown: 'Browsers' },
  os: { filter: 'Operating system', breakdown: 'Operating systems' },
  utmSource: { filter: 'UTM source', breakdown: 'UTM sources' },
  utmMedium: { filter: 'UTM medium', breakdown: 'UTM mediums' },
  utmCampaign: { filter: 'UTM campaign', breakdown: 'UTM campaigns' },
  utmTerm: { filter: 'UTM term', breakdown: 'UTM terms' },
  utmContent: { filter: 'UTM content', breakdown: 'UTM content' },
}
