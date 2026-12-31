import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { DestinationArrowIcon } from '@/components/icons/destination-arrow-icon'
import { content } from '@/styles/tokens.stylex'

// Where a link sends visitors, after an arrow turning from the short link above and, when given, the site's
// icon; its one-line URL gives way first when the line runs out of room. The marks centre on the line while
// the URL carries its baseline, so cells aligned to the line's baseline meet the text, not the marks.
export function LinkIdentityDestination({
  icon,
  children,
  ...props
}: ComponentProps<'span'> & { icon?: ReactNode }) {
  return (
    <span {...props} {...stylex.props(styles.destination)}>
      <DestinationArrowIcon xstyle={[styles.mark, styles.arrow]} />
      {icon && <span {...stylex.props(styles.mark)}>{icon}</span>}
      {children}
    </span>
  )
}

const styles = stylex.create({
  destination: { display: 'flex', alignItems: 'baseline', gap: 4, minWidth: 0, flexShrink: 1 },
  mark: { display: 'flex', flexShrink: 0, alignSelf: 'center' },
  // Drawn at the meta line's size rather than the 18px frame, so it reads with 12px text.
  arrow: { width: 14, height: 14, color: content.tertiary },
})
