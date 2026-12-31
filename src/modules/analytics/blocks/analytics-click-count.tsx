import { MorphFigure } from '@/components/ui/morph-figure'
import { pluralize } from '@/components/ui/pluralize'
import { Text } from '@/components/ui/text'

// A span's clicks as a quiet figure, such as "1,940 clicks", beside the span on a card's title line; it morphs
// to a new span's clicks.
export function AnalyticsClickCount({ clicks }: { clicks: number }) {
  return (
    <Text size="sm">
      <MorphFigure>{pluralize(clicks, 'click')}</MorphFigure>
    </Text>
  )
}
