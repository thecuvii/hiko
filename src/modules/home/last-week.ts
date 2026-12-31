import { trafficSelection } from './traffic-selection'

// The span Home's analytics start on, so its blocks and its prefetch share one summary: Traffic's and Where's
// default.
export const lastWeek = trafficSelection('7d')
