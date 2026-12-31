import * as stylex from '@stylexjs/stylex'
import { MorphFigure } from '@/components/ui/morph-figure'
import { Tooltip } from '@/components/ui/tooltip'
import { TooltipContent } from '@/components/ui/tooltip-content'
import { TooltipTrigger } from '@/components/ui/tooltip-trigger'
import { dashboardTiers } from '@/components/layout/dashboard-tiers.stylex'
import { focusRing } from '@/styles/focus-ring'
import { background, border, content, radius, space, state, text } from '@/styles/tokens.stylex'

// The span's clicks anchored on the left, followed on the same baseline by a compact change badge whose
// tooltip names the prior span and its click count, or a quiet note when there is no percentage to show.
// Its figures morph as the span changes.
export function HomeTrafficFigure({
  clicks,
  change,
  note,
}: {
  clicks: string
  change?: { text: string; tone: 'up' | 'down' | 'flat'; against: string } | null
  note?: string | null
}) {
  return (
    <div {...stylex.props(styles.figure)}>
      <p {...stylex.props(styles.clicks)}>
        <MorphFigure>{clicks}</MorphFigure>
        <span {...stylex.props(styles.unit)}>clicks</span>
      </p>
      {change && (
        <Tooltip>
          <TooltipTrigger
            render={
              <span
                tabIndex={0}
                aria-label={`${change.text} ${change.against}`}
                {...stylex.props(styles.badge, tones[change.tone], focusRing.outside)}
              />
            }
          >
            <MorphFigure xstyle={styles.delta}>{change.text}</MorphFigure>
          </TooltipTrigger>
          <TooltipContent side="top">{change.against}</TooltipContent>
        </Tooltip>
      )}
      {note && <p {...stylex.props(styles.note)}>{note}</p>}
    </div>
  )
}

const styles = stylex.create({
  figure: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: space.md,
    rowGap: space.xs,
  },
  clicks: {
    display: 'flex',
    alignItems: 'baseline',
    gap: space.sm,
    margin: 0,
    fontSize: {
      default: text.display,
      [dashboardTiers.compact]: text.xxl,
    },
    lineHeight: 1.1,
    fontWeight: 600,
    letterSpacing: '-0.02em',
    fontVariantNumeric: 'tabular-nums',
    color: content.primary,
  },
  unit: {
    fontSize: text.md,
    fontWeight: 400,
    letterSpacing: 'normal',
    color: content.secondary,
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    height: 20,
    paddingInline: 6,
    boxSizing: 'border-box',
    borderRadius: radius.sm,
    fontSize: text.sm,
    fontWeight: 500,
    lineHeight: 1,
    whiteSpace: 'nowrap',
    cursor: 'default',
  },
  delta: { fontVariantNumeric: 'tabular-nums' },
  note: {
    margin: 0,
    fontSize: text.sm,
    lineHeight: '18px',
    color: content.tertiary,
  },
})

const tones = stylex.create({
  up: {
    color: state.successForeground,
    backgroundColor: `color-mix(in oklch, ${state.successForeground} 10%, transparent)`,
    boxShadow: `inset 0 0 0 1px color-mix(in oklch, ${state.successForeground} 24%, transparent)`,
  },
  down: {
    color: state.errorText,
    backgroundColor: `color-mix(in oklch, ${state.errorText} 10%, transparent)`,
    boxShadow: `inset 0 0 0 1px color-mix(in oklch, ${state.errorText} 24%, transparent)`,
  },
  flat: {
    color: content.secondary,
    backgroundColor: background.subtle,
    boxShadow: `inset 0 0 0 1px ${border.default}`,
  },
})
