import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { AnalyticsFlowMessage } from './analytics-flow-message'

// No clicks in the period, in the room the flow takes.
export default function AnalyticsFlowMessagePreview() {
  return (
    <Card>
      <AnalyticsFlowMessage>
        <Text size="sm">No clicks in this period</Text>
      </AnalyticsFlowMessage>
    </Card>
  )
}
