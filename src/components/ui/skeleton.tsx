import * as stylex from '@stylexjs/stylex'
import { background, radius } from '@/styles/tokens.stylex'

const pulse = stylex.keyframes({
  '0%': { opacity: 1 },
  '50%': { opacity: 0.55 },
  '100%': { opacity: 1 },
})

// A placeholder shape in a fixed layout while a region loads. Lines and blocks fill their width by default;
// a circle is as wide as it is tall.
export function Skeleton({
  shape = 'line',
  width,
  height,
  xstyle,
}: {
  shape?: 'line' | 'block' | 'circle'
  width?: number | string
  height?: number | string
  xstyle?: stylex.StyleXStyles
}) {
  return (
    <span
      aria-hidden="true"
      {...stylex.props(
        styles.skeleton,
        shapes[shape],
        styles.size(
          width ?? (shape === 'circle' ? defaultHeights.circle : '100%'),
          height ?? defaultHeights[shape],
        ),
        xstyle,
      )}
    />
  )
}

const defaultHeights = { line: 12, block: 64, circle: 28 }

const styles = stylex.create({
  skeleton: {
    display: 'block',
    flexShrink: 0,
    maxWidth: '100%',
    backgroundColor: background.inset,
    animationName: { default: pulse, '@media (prefers-reduced-motion: reduce)': 'none' },
    animationDuration: '1.6s',
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
  },
  size: (width: number | string, height: number | string) => ({ width, height }),
})

const shapes = stylex.create({
  line: { borderRadius: radius.xs },
  block: { borderRadius: radius.md },
  circle: { borderRadius: radius.full },
})
