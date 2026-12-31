import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { StatusStrip } from '@/components/ui/status-strip'

// The 30-day check strip, ending today on the right. A domain younger than 30 days leaves the earlier days
// blank, so every strip keeps one time scale. On a domain's page it is `wide`, spreading across its card.
export function DomainChecksStrip({
  wide = false,
  ...props
}: Omit<ComponentProps<typeof StatusStrip>, 'xstyle'> & { wide?: boolean }) {
  const chart = props.view !== 'table'
  return (
    <div title={chart ? props.label : undefined} {...stylex.props(wide && chart && styles.frame)}>
      <StatusStrip
        {...props}
        xstyle={wide ? [styles.wide, styles.days(props.segments.length)] : styles.compact}
      />
    </div>
  )
}

const styles = stylex.create({
  frame: { display: 'flex', justifyContent: 'flex-end' },
  // Thirty 4px days with 2px gaps.
  compact: { width: 178, justifyContent: 'end' },
  wide: { display: 'grid', gridAutoColumns: 'minmax(4px, 1fr)', columnGap: 4 },
  // The share of thirty equal days, gaps included, that these days take.
  days: (count: number) => ({ width: `calc((100% + 4px) * ${count} / 30 - 4px)` }),
})
