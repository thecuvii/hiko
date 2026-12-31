import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, content, radius, space, text } from '@/styles/tokens.stylex'
import { domainListWidth } from './domain-list-width.stylex'
import { chartFrame } from '@/components/charts/chart-frame'

// Clicks per day, then a bar scaled against the busiest path on the hostname (share from 0 to 1) when it has others
// to compare with; without a share the bar's place stays empty. A narrow list drops the bar.
export function DomainPathTraffic({
  share,
  children,
  ...props
}: ComponentProps<'span'> & { share?: number }) {
  return (
    <span {...props} {...stylex.props(styles.traffic)}>
      <span {...stylex.props(styles.value)}>{children}</span>
      {share !== undefined && (
        <span aria-hidden="true" {...stylex.props(styles.track)}>
          {share > 0 && (
            <span
              {...stylex.props(chartFrame.bar, styles.bar, styles.width(`${Math.min(1, share) * 100}%`))}
            />
          )}
        </span>
      )}
    </span>
  )
}

const styles = stylex.create({
  traffic: {
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0, 1fr) 56px', [domainListWidth.compact]: 'minmax(0, 1fr)' },
    alignItems: 'center',
    gap: space.sm,
  },
  track: {
    display: { default: 'flex', [domainListWidth.compact]: 'none' },
    height: 6,
    borderRadius: radius.xs,
    backgroundColor: background.inset,
  },
  bar: { height: '100%' },
  width: (width: string) => ({ width }),
  value: {
    display: 'flex',
    justifyContent: 'flex-end',
    fontSize: text.sm,
    fontVariantNumeric: 'tabular-nums',
    color: content.secondary,
    whiteSpace: 'nowrap',
  },
})
