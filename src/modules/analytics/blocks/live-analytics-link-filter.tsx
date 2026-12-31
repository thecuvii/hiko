import * as stylex from '@stylexjs/stylex'
import { CloseIcon } from '@/components/icons/close-icon'
import { LinksIcon } from '@/components/icons/links-icon'
import { Button } from '@/components/ui/button'

export function LiveAnalyticsLinkFilter({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <Button size="sm" aria-label="Clear link filter" title={label} xstyle={styles.filter} onClick={onClear}>
      <LinksIcon />
      <span {...stylex.props(styles.label)}>{label}</span>
      <CloseIcon />
    </Button>
  )
}

const styles = stylex.create({
  filter: {
    maxWidth: '100%',
    minWidth: 0,
    flexShrink: 1,
  },
  label: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
})
