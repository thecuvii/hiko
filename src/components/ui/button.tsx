import * as stylex from '@stylexjs/stylex'
import { Button as BaseButton } from '@base-ui/react/button'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { background, border, control, danger, effect, primary, radius, text } from '@/styles/tokens.stylex'
import { controlStyles } from './control-styles'

// Secondary is the default button and shares the text field material; icon sizes are square.
// The link variant sits inside running text, usually rendered as a router link with nativeButton={false}.
export function Button({
  variant = 'secondary',
  size = 'md',
  xstyle,
  ...props
}: ComponentProps<typeof BaseButton> & {
  variant?: 'secondary' | 'primary' | 'danger' | 'ghost' | 'link'
  size?: 'md' | 'sm' | 'icon' | 'icon-sm'
  xstyle?: stylex.StyleXStyles
}) {
  return (
    <BaseButton
      type="button"
      {...props}
      {...stylex.props(
        controlStyles.base,
        controlStyles.pressable,
        focusRing.outside,
        styles.button,
        variants[variant],
        sizes[size],
        xstyle,
      )}
    />
  )
}

const styles = stylex.create({
  // Buttons may render as links, which keep the button look.
  button: {
    width: 'fit-content',
    flexShrink: 0,
    justifyContent: 'center',
    whiteSpace: 'nowrap',
    textDecoration: 'none',
  },
})

const variants = stylex.create({
  secondary: {},
  primary: {
    color: primary.onAction,
    backgroundColor: {
      default: primary.action,
      ':hover:not(:disabled)': primary.highlight,
      ':active:not(:disabled)': primary.action,
    },
    boxShadow: { default: effect.solid, ':active:not(:disabled)': effect.solidPressed },
  },
  danger: {
    color: danger.foreground,
    backgroundColor: {
      default: danger.default,
      ':hover:not(:disabled)': danger.hover,
      ':active:not(:disabled)': danger.pressed,
    },
    boxShadow: { default: effect.solid, ':active:not(:disabled)': effect.solidPressed },
  },
  ghost: {
    backgroundColor: {
      default: 'transparent',
      ':hover:not(:disabled)': background.raised,
      ':is([data-popup-open])': background.raised,
      ':active:not(:disabled)': background.inset,
    },
    boxShadow: 'none',
  },
  link: {
    height: 'auto',
    paddingInline: 0,
    fontSize: 'inherit',
    lineHeight: 'inherit',
    backgroundColor: 'transparent',
    boxShadow: 'none',
    borderRadius: radius.xs,
    textDecoration: 'underline',
    textUnderlineOffset: 3,
    textDecorationColor: { default: border.default, ':hover': 'currentColor' },
  },
})

const sizes = stylex.create({
  md: {},
  sm: {
    height: control.heightSm,
    paddingInline: control.paddingInlineSm,
    gap: control.gapSm,
    fontSize: text.sm,
    borderRadius: radius.xs,
  },
  icon: { width: control.height, paddingInline: 0 },
  'icon-sm': {
    width: control.heightSm,
    height: control.heightSm,
    paddingInline: 0,
    gap: control.gapSm,
    fontSize: text.sm,
    borderRadius: radius.xs,
  },
})
