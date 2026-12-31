import * as stylex from '@stylexjs/stylex'
import { SiteIcon } from '@/components/ui/site-icon/site-icon'

// A source is context, so its site identity stays beside the label without suggesting a link action.
export function AnalyticsReferrerLabel({ label, faviconSrc }: { label: string; faviconSrc: string | null }) {
  return (
    <span title={label} {...stylex.props(styles.source)}>
      <SiteIcon src={faviconSrc ?? undefined} size={16} />
      <span {...stylex.props(styles.label)}>{label}</span>
    </span>
  )
}

const styles = stylex.create({
  source: { display: 'flex', alignItems: 'center', gap: 4, minWidth: 0, maxWidth: '100%' },
  label: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
})
