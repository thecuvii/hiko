import * as stylex from '@stylexjs/stylex'
import { useContext, useRef, type ReactNode } from 'react'
import { SortableKeyboardPlugin } from '@dnd-kit/dom/sortable'
import { useSortable } from '@dnd-kit/react/sortable'
import { Card } from '@/components/ui/card'
import { CardActions } from '@/components/ui/card-actions'
import { CardHeader } from '@/components/ui/card-header'
import { CardTitle } from '@/components/ui/card-title'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Text } from '@/components/ui/text'
import { focusRing } from '@/styles/focus-ring'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { background, effect, radius, space } from '@/styles/tokens.stylex'
import { DashboardCardEdges } from './dashboard-card-edges'
import { dashboardPlacementContext } from './dashboard-placement-context'
import { DashboardTierProbe } from './dashboard-tier-probe'
import { dashboardShiftContext } from './dashboard-shift-context'
import { useDashboardShifts } from './use-dashboard-shifts'
import { dashboardWidgetContext } from './dashboard-widget-context'

// The card of the widget a DashboardGrid is rendering, at that widget's place in the layout, with the title
// and icon it is registered with. The title is the handle: the card lifts and follows the pointer while the place it
// will land in shows empty, and a card that changes places slides there. Its edges resize it. Controls sit at
// the end of the header. The body fills the rest of the card and scrolls when its content is taller, fading out
// where more lies beyond; with `scrolls` off it holds still and its content takes exactly its height, for a
// widget that keeps one part in view and scrolls another itself. It is the dashboard-body size container its
// content's tiers answer to, and a probe in it tells when a container query flips, so its DashboardShift parts
// move to their new places instead of jumping.
export function DashboardCard({
  badge,
  description,
  actions,
  busy = false,
  scrolls = true,
  children,
}: {
  badge?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  busy?: boolean
  scrolls?: boolean
  children: ReactNode
}) {
  const widget = useContext(dashboardWidgetContext)
  const id = widget?.id ?? ''
  const placement = useContext(dashboardPlacementContext)[id]
  // The grid decides where cards go, so only the keyboard stepping of the sortable plugins is kept.
  const { ref, handleRef, targetRef, isDragSource } = useSortable({
    id,
    index: placement?.index ?? 0,
    disabled: !placement,
    plugins: [SortableKeyboardPlugin],
  })
  const probe = useRef<HTMLSpanElement>(null)
  const registry = useDashboardShifts(probe)
  if (!widget || !placement) return null
  const { title } = widget
  return (
    <div
      ref={targetRef}
      data-dashboard-cell={id}
      {...stylex.props(
        styles.cell,
        placement.slot > 0 && styles.afterAnother,
        placement.slot < placement.count - 1 && styles.beforeAnother,
        isDragSource && styles.landing,
      )}
      style={placement.variables}
    >
      <Card
        render={<section ref={ref} aria-label={title} aria-busy={busy || undefined} />}
        xstyle={[styles.card, isDragSource && styles.lifted]}
      >
        <CardHeader>
          <div
            ref={handleRef}
            {...stylex.props(styles.handle, description != null && styles.described, focusRing.outside)}
          >
            <div {...stylex.props(styles.title)}>
              <CardTitle icon={widget.icon}>{title}</CardTitle>
              {badge}
            </div>
            {description && (
              <Text size="sm" xstyle={styles.description}>
                {description}
              </Text>
            )}
          </div>
          {actions && <CardActions>{actions}</CardActions>}
        </CardHeader>
        {scrolls ? (
          <ScrollArea xstyle={styles.body} contentXstyle={styles.content}>
            <DashboardTierProbe ref={probe} />
            <dashboardShiftContext.Provider value={registry}>{children}</dashboardShiftContext.Provider>
          </ScrollArea>
        ) : (
          <div {...stylex.props(styles.body)}>
            <div {...stylex.props(styles.content, styles.held)}>
              <DashboardTierProbe ref={probe} />
              <dashboardShiftContext.Provider value={registry}>{children}</dashboardShiftContext.Provider>
            </div>
          </div>
        )}
      </Card>
      <DashboardCardEdges title={title} row={placement.row} slot={placement.slot} count={placement.count} />
    </div>
  )
}

const styles = stylex.create({
  // Its row and columns come from the layout; stacked on narrow screens, it keeps its row's height.
  cell: {
    position: 'relative',
    minWidth: 0,
    minHeight: 0,
    borderRadius: radius.lg,
    gridRow: { default: 'var(--dashboard-row)', [breakpoints.content]: 'auto' },
    gridColumn: { default: 'var(--dashboard-span)', [breakpoints.content]: '1 / -1' },
    height: { default: null, [breakpoints.content]: 'var(--dashboard-height)' },
  },
  // Half the gap on each side shared with another card of the row.
  afterAnother: { marginInlineStart: { default: `calc(${space.lg} / 2)`, [breakpoints.content]: 0 } },
  beforeAnother: { marginInlineEnd: { default: `calc(${space.lg} / 2)`, [breakpoints.content]: 0 } },
  // Where the carried card will land.
  landing: { backgroundColor: background.inset },
  // The body runs from the header to the bottom edge, so content scrolls up under the header and out at the
  // bottom; the card keeps no padding there and no gap above it.
  // Header controls can answer the width inside the card's padding as `@container dashboard-card`; the body
  // answers its own size.
  card: {
    boxSizing: 'border-box',
    height: '100%',
    minHeight: 0,
    paddingBottom: 0,
    gap: 0,
    containerType: 'inline-size',
    containerName: 'dashboard-card',
  },
  lifted: { boxShadow: effect.overlay, cursor: 'grabbing' },
  // The handle spans the header and lays its lines on the header's columns, so the controls sit over its first
  // line's end and stay clickable above it; the description runs the full width under both.
  handle: {
    gridColumn: '1 / -1',
    gridRow: 1,
    display: 'grid',
    gridTemplateColumns: 'subgrid',
    gridTemplateRows: 'subgrid',
    minWidth: 0,
    cursor: 'grab',
    touchAction: 'none',
    borderRadius: 4,
  },
  // With a description the handle takes the header's second row too, so the controls center on the title alone.
  described: { gridRow: '1 / span 2' },
  description: { gridColumn: '1 / -1' },
  title: { display: 'flex', alignItems: 'center', gap: space.xs, minWidth: 0 },
  // Out to the card's bottom and sides, so the fade reaches the bottom and the scrollbar hugs the edge.
  body: { flexGrow: 1, marginInline: -16, containerType: 'size', containerName: 'dashboard-body' },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.lg,
    paddingTop: space.lg,
    paddingInline: 16,
    paddingBottom: 16,
    boxSizing: 'border-box',
  },
  // A body that holds still gives its content its whole height, and nothing past it.
  held: { position: 'relative', height: '100%', overflow: 'hidden' },
})
