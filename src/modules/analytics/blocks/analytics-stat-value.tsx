import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { MorphFigure } from '@/components/ui/morph-figure'
import { space } from '@/styles/tokens.stylex'
import { analyticsStatLayout } from './analytics-stat-layout'

// A headline figure sized to fit its card; a text figure morphs as it changes, other content is shown as is.
export function AnalyticsStatValue(props: ComponentProps<'p'>) {
  const value =
    typeof props.children === 'string' || typeof props.children === 'number'
      ? String(props.children)
      : undefined
  const width = value
    ? [...value].reduce((sum, char) => sum + (/\d/.test(char) ? 0.6 : /[,.:]/.test(char) ? 0.32 : 0.58), 0)
    : 8.4
  return (
    <p
      {...props}
      {...stylex.props(
        styles.value(
          analyticsStatLayout.valueHeight,
          `min(28px, calc(100cqi / ${Math.max(1.2, width).toFixed(2)}))`,
        ),
      )}
    >
      {value === undefined ? props.children : <MorphFigure>{value}</MorphFigure>}
    </p>
  )
}

const styles = stylex.create({
  value: (height: number, fontSize: string) => ({
    display: 'flex',
    alignItems: 'center',
    height,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    margin: 0,
    marginTop: space.xs,
    fontSize,
    fontWeight: 600,
    letterSpacing: '-0.02em',
    lineHeight: 1.2,
    fontVariantNumeric: 'tabular-nums',
  }),
})
