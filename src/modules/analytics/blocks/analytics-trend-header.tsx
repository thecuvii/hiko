import * as stylex from '@stylexjs/stylex'
import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { CardTitle } from '@/components/ui/card-title'
import { Checkbox } from '@/components/ui/checkbox'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Text } from '@/components/ui/text'
import { chartViews } from '@/modules/analytics/chart-views'
import { space } from '@/styles/tokens.stylex'
import { AnalyticsToggleLabel } from './analytics-toggle-label'

// The bot option keeps its place even before excluded requests are known, disabled when it cannot apply.
export function AnalyticsTrendHeader({
  description,
  bots = false,
  disabled = false,
  pending = false,
  view = 'chart',
  onBotsChange = () => {},
  onViewChange = () => {},
}: {
  description: string
  bots?: boolean
  disabled?: boolean
  pending?: boolean
  view?: 'chart' | 'table'
  onBotsChange?: (bots: boolean) => void
  onViewChange?: (view: 'chart' | 'table') => void
}) {
  return (
    <div {...stylex.props(styles.header)}>
      <div {...stylex.props(styles.heading)}>
        <CardTitle icon={<AnalyticsIcon />}>Clicks over time</CardTitle>
        <Text size="sm">{description}</Text>
      </div>
      <div {...stylex.props(styles.actions)}>
        <AnalyticsToggleLabel>
          <Checkbox checked={bots} disabled={disabled} onCheckedChange={onBotsChange} />
          Include bots
        </AnalyticsToggleLabel>
        <fieldset disabled={pending} aria-label="Clicks view" {...stylex.props(styles.controls)}>
          <SegmentedControl
            aria-label="Clicks view"
            options={chartViews}
            value={view}
            onValueChange={onViewChange}
          />
        </fieldset>
      </div>
    </div>
  )
}

const styles = stylex.create({
  header: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: space.md,
    rowGap: space.sm,
    minWidth: 0,
  },
  heading: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 160,
    minWidth: 0,
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.sm,
    marginBlock: -4,
  },
  controls: { borderWidth: 0, margin: 0, padding: 0, minWidth: 0 },
})
