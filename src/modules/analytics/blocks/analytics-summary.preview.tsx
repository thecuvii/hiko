import { AnalyticsSummary } from './analytics-summary'

export default function AnalyticsSummaryPreview() {
  return (
    <AnalyticsSummary rows={[1, 3]}>
      Most of the extra 211 clicks came from news.ycombinator.com [1], mainly on desktop [3].
    </AnalyticsSummary>
  )
}
