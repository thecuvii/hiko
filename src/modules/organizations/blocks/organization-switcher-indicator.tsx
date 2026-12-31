import * as stylex from '@stylexjs/stylex'
import { MoreIcon } from '@/components/icons/more-icon'
import { content } from '@/styles/tokens.stylex'

// The quiet affordance at the end of the switcher trigger.
export function OrganizationSwitcherIndicator() {
  return <MoreIcon xstyle={styles.indicator} />
}

const styles = stylex.create({
  indicator: { flexShrink: 0, color: content.secondary },
})
