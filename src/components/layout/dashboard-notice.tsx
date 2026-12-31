import * as stylex from '@stylexjs/stylex'
import { useContext, type ReactNode } from 'react'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateActions } from '@/components/ui/empty-state-actions'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateIcon } from '@/components/ui/empty-state-icon'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { background, state } from '@/styles/tokens.stylex'
import { dashboardTiers } from './dashboard-tiers.stylex'
import { dashboardWidgetContext } from './dashboard-widget-context'

// What a widget shows in place of its content when it has none to show: nothing in its span, analytics not set
// up, or an error, as an EmptyState in the middle of the room the content would take, under the widget's own
// icon. The title says what is absent or wrong; the description, if any, why or what comes next; the action,
// if any, such as a retry, follows them; a description that only repeats the title is left out. A short card
// drops the icon.
export function DashboardNotice({
  tone = 'neutral',
  title,
  action,
  children,
}: {
  tone?: 'neutral' | 'error'
  title: ReactNode
  action?: ReactNode
  children?: ReactNode
}) {
  const widget = useContext(dashboardWidgetContext)
  return (
    <EmptyState xstyle={styles.notice}>
      {widget?.icon && <EmptyStateIcon xstyle={styles.icon}>{widget.icon}</EmptyStateIcon>}
      <EmptyStateTitle xstyle={tone === 'error' && styles.error}>{title}</EmptyStateTitle>
      {children && children !== title && <EmptyStateDescription>{children}</EmptyStateDescription>}
      {action && <EmptyStateActions>{action}</EmptyStateActions>}
    </EmptyState>
  )
}

const styles = stylex.create({
  notice: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBlock: { default: 32, [dashboardTiers.short]: 8 },
  },
  // On a card, the icon's tile is the card's quiet fill so it still reads as a tile.
  icon: { display: { default: 'grid', [dashboardTiers.short]: 'none' }, backgroundColor: background.subtle },
  error: { color: state.errorText },
})
