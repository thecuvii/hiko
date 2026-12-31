import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { Button } from '@/components/ui/button'
import { Popover } from '@/components/ui/popover'
import { PopoverContent } from '@/components/ui/popover-content'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { live, space, text } from '@/styles/tokens.stylex'
import type { LiveAnalyticsResult } from '@/modules/analytics/live-analytics-result'
import { LiveAnalyticsGeography } from './live-analytics-geography'
import { LiveAnalyticsLinks } from './live-analytics-links'
import { liveAnalyticsWidgetStyles } from './live-analytics-widget.stylex'

export function LiveAnalyticsRankings({
  data,
  unavailable,
  activeCountry,
  onSelectCountry,
  onPreviewCountry,
  onSelectLink,
  portalContainer,
}: {
  data?: LiveAnalyticsResult
  unavailable?: boolean
  activeCountry: string | null
  onSelectCountry: (country: string | null) => void
  onPreviewCountry: (country: string | null) => void
  onSelectLink?: (linkId: string) => void
  portalContainer?: ComponentProps<typeof PopoverContent>['container']
}) {
  return (
    <Popover
      onOpenChange={(open) => {
        if (!open) onPreviewCountry(null)
      }}
    >
      <PopoverTrigger render={<Button size="sm" xstyle={liveAnalyticsWidgetStyles.control} />}>
        <AnalyticsIcon />
        Rankings
      </PopoverTrigger>
      <PopoverContent
        container={portalContainer}
        align="end"
        aria-label="Traffic rankings"
        xstyle={[liveAnalyticsWidgetStyles.surface, styles.popup]}
      >
        {unavailable ? (
          <p {...stylex.props(styles.note, liveAnalyticsWidgetStyles.secondaryText)}>
            Rankings are unavailable until click analytics loads.
          </p>
        ) : (
          <>
            <LiveAnalyticsGeography
              data={data}
              activeCountry={activeCountry}
              onSelectCountry={onSelectCountry}
              onPreviewCountry={onPreviewCountry}
            />
            <div {...stylex.props(styles.links)}>
              <LiveAnalyticsLinks data={data} onSelect={onSelectLink} />
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}

const styles = stylex.create({
  popup: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.lg,
    width: 'min(360px, calc(100vw - 48px))',
    maxHeight: 'min(540px, calc(100dvh - 100px))',
    padding: 16,
    boxSizing: 'border-box',
  },
  links: {
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: live.glassDivider,
  },
  note: { margin: 0, fontSize: text.sm, lineHeight: 1.5, color: live.glassTextSecondary },
})
