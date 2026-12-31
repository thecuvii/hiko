import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { background, content, radius } from '@/styles/tokens.stylex'

// The leading visual; the icon variant sets an icon on a round chip the size of an avatar.
export function ListItemMedia({
  variant = 'default',
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'div'> & { variant?: 'default' | 'icon'; xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(
      { 'aria-hidden': true, ...stylex.props(styles.media, variants[variant], xstyle) },
      props,
    ),
  })
}

const styles = stylex.create({
  media: { display: 'flex', flexShrink: 0 },
})

const variants = stylex.create({
  default: {},
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 30,
    height: 30,
    borderRadius: radius.full,
    color: content.primary,
    backgroundColor: background.raised,
  },
})
