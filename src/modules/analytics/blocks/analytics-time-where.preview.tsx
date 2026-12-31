import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { AnalyticsTimeWhere } from './analytics-time-where'

export default function AnalyticsTimeWherePreview() {
  return (
    <AnalyticsTimeWhere>
      <Card>
        <Text>Clicks over time</Text>
      </Card>
      <Card>
        <Text>Where</Text>
      </Card>
    </AnalyticsTimeWhere>
  )
}
