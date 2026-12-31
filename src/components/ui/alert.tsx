import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { ErrorIcon } from '@/components/icons/error-icon'
import { InfoIcon } from '@/components/icons/info-icon'
import { WarningIcon } from '@/components/icons/warning-icon'
import { alert, background, content, effect, radius, space, text } from '@/styles/tokens.stylex'

const icons = { error: ErrorIcon, warning: WarningIcon, neutral: InfoIcon }

// Errors and warnings are solid banners; neutral notes sit quietly on the page.
// Compose AlertDescription, then an optional AlertAction.
export function Alert({
  tone = 'error',
  render,
  xstyle,
  children,
  ...props
}: useRender.ComponentProps<'div'> & {
  tone?: 'error' | 'warning' | 'neutral'
  xstyle?: stylex.StyleXStyles
}) {
  const Icon = icons[tone]
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(
      {
        role: tone === 'error' ? 'alert' : undefined,
        children: (
          <>
            <Icon xstyle={styles.icon} />
            {children}
          </>
        ),
        ...stylex.props(styles.alert, tones[tone], xstyle),
      },
      props,
    ),
  })
}

const styles = stylex.create({
  alert: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: space.sm,
    minHeight: 32,
    // An action's small button overhangs the first line, so the banner makes room for it.
    paddingBlock: { default: 7, [stylex.when.descendant(':is([data-slot="alert-action"])')]: 12 },
    paddingInline: space.md,
    boxSizing: 'border-box',
    borderRadius: radius.sm,
    fontSize: text.md,
    lineHeight: 1.4,
    overflowWrap: 'anywhere',
  },
  icon: { flexShrink: 0 },
})

const tones = stylex.create({
  error: {
    color: alert.onSolid,
    backgroundImage: `linear-gradient(in oklch, ${alert.errorTop}, ${alert.errorBottom})`,
    boxShadow: effect.banner,
  },
  warning: {
    color: alert.onSolid,
    backgroundImage: `linear-gradient(in oklch, ${alert.warningTop}, ${alert.warningBottom})`,
    boxShadow: effect.banner,
  },
  neutral: { color: content.secondary, backgroundColor: background.subtle },
})
