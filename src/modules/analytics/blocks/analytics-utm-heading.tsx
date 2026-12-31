import * as stylex from '@stylexjs/stylex'
import { InfoIcon } from '@/components/icons/info-icon'
import { UtmTemplateIcon } from '@/components/icons/utm-template-icon'
import { SectionTitle } from '@/components/layout/section-title'
import { Button } from '@/components/ui/button'
import { Popover } from '@/components/ui/popover'
import { PopoverContent } from '@/components/ui/popover-content'
import { PopoverDescription } from '@/components/ui/popover-description'
import { PopoverTitle } from '@/components/ui/popover-title'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { Text } from '@/components/ui/text'
import { space } from '@/styles/tokens.stylex'

// Capture details stay available on demand without interrupting the report.
export function AnalyticsUtmHeading() {
  return (
    <div {...stylex.props(styles.heading)}>
      <SectionTitle icon={<UtmTemplateIcon />}>UTM performance</SectionTitle>
      <Popover>
        <PopoverTrigger render={<Button variant="ghost" size="icon-sm" aria-label="About UTM performance" />}>
          <InfoIcon />
        </PopoverTrigger>
        <PopoverContent align="start" xstyle={styles.help}>
          <PopoverTitle>About UTM performance</PopoverTitle>
          <PopoverDescription>
            Top 10 values across links. Select a row to filter the report.
          </PopoverDescription>
          <Text size="sm">
            Values are captured from the final destination URL at redirect time. Preview pages have no
            destination redirect.
          </Text>
          <Text size="sm">
            <strong>Not set</strong> means a missing or blank value. <strong>Not collected</strong> means an
            older event.
          </Text>
          <Text size="sm">
            Values over 200 bytes are grouped separately. Later link or template edits do not change history.
          </Text>
        </PopoverContent>
      </Popover>
    </div>
  )
}

const styles = stylex.create({
  heading: { display: 'flex', alignItems: 'center', gap: space.xs, minWidth: 0, gridColumn: '1' },
  help: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    width: 360,
    maxWidth: 'min(360px, calc(100vw - 24px))',
    padding: space.md,
  },
})
