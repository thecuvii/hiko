import * as stylex from '@stylexjs/stylex'
import { Avatar as BaseAvatar } from '@base-ui/react/avatar'
import type { ComponentProps } from 'react'
import { background, content, primary, radius, text } from '@/styles/tokens.stylex'

// People are round and neutral; organizations are square in the brand color. Compose AvatarFallback inside.
export function Avatar({
  shape = 'circle',
  size = 'md',
  xstyle,
  ...props
}: ComponentProps<typeof BaseAvatar.Root> & {
  shape?: 'circle' | 'square'
  size?: 'sm' | 'md' | 'lg'
  xstyle?: stylex.StyleXStyles
}) {
  return (
    <BaseAvatar.Root
      aria-hidden="true"
      {...props}
      {...stylex.props(styles.avatar, shapes[shape], radii[shape][size], sizes[size], xstyle)}
    />
  )
}

const styles = stylex.create({
  avatar: {
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    overflow: 'hidden',
    fontSize: text.md,
    fontWeight: 600,
  },
})

const shapes = stylex.create({
  circle: { color: content.primary, backgroundColor: background.raised },
  square: { color: primary.onAction, backgroundColor: primary.action },
})

const circleRadii = stylex.create({
  sm: { borderRadius: radius.full },
  md: { borderRadius: radius.full },
  lg: { borderRadius: radius.full },
})

// Small squares round less, so the corner keeps its proportion.
const squareRadii = stylex.create({
  sm: { borderRadius: radius.xs },
  md: { borderRadius: radius.sm },
  lg: { borderRadius: radius.sm },
})

const radii = { circle: circleRadii, square: squareRadii }

const sizes = stylex.create({
  sm: { width: 20, height: 20, fontSize: text.xs },
  md: { width: 28, height: 28 },
  lg: { width: 30, height: 30 },
})
