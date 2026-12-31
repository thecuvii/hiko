import * as stylex from '@stylexjs/stylex'
import { errorMessage } from '@/components/ui/error-message'
import { focusRing } from '@/styles/focus-ring'
import { content, text } from '@/styles/tokens.stylex'

// A refresh failure cannot insert a banner above the cached report. Its status keeps three lines reserved;
// longer error details stay available to keyboard and pointer scrolling.
export function AnalyticsReportStatus({ error, retained = false }: { error?: unknown; retained?: boolean }) {
  const message =
    error && retained
      ? `Could not refresh analytics. Showing the last successful report. ${errorMessage(error)}`
      : null
  return (
    <div
      role="status"
      aria-label="Analytics report status"
      tabIndex={message ? 0 : undefined}
      {...stylex.props(styles.status, focusRing.inside)}
    >
      {message}
    </div>
  )
}

const styles = stylex.create({
  status: {
    height: 60,
    flexShrink: 0,
    minWidth: 0,
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    scrollbarGutter: 'stable',
    overflowWrap: 'anywhere',
    fontSize: text.sm,
    lineHeight: '20px',
    color: content.secondary,
  },
})
