import { analyticsColumns } from './analytics-columns'

// Clicks recorded before traffic was classified count as human visits.
export const trafficClass = `if(${analyticsColumns.traffic} = '', 'human', ${analyticsColumns.traffic})`
