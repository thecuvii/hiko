import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { liveAnalyticsWidgetStyles } from './live-analytics-widget.stylex'

// A quiet, readable heading for each live figure and list.
export function LiveAnalyticsLabel({
  icon,
  children,
  ...props
}: ComponentProps<'h3'> & { icon?: ReactNode }) {
  return (
    <h3 {...props} {...stylex.props(styles.label, liveAnalyticsWidgetStyles.secondaryText)}>
      {icon && (
        <span aria-hidden="true" {...stylex.props(styles.icon)}>
          {icon}
        </span>
      )}
      {children}
    </h3>
  )
}

const styles = stylex.create({
  label: {
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    fontFamily: 'inherit',
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.4,
    letterSpacing: 0,
    textTransform: 'none',
  },
  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: 18,
    height: 18,
  },
})
