import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { background, border, content, font, primary, radius, state, text } from '@/styles/tokens.stylex'

// A short label in a tone. The code variant sets a status or code, such as "404" or "3d", in small mono type,
// as a list's leading column.
export function Badge({
  tone = 'neutral',
  variant = 'label',
  ...props
}: ComponentProps<'span'> & {
  tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'error'
  variant?: 'label' | 'code'
}) {
  return (
    <span
      {...props}
      {...stylex.props(
        styles.badge,
        variant === 'code' && styles.code,
        tones[tone],
        variant === 'code' && tone === 'neutral' && styles.quiet,
      )}
    />
  )
}

const styles = stylex.create({
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    height: 20,
    paddingInline: 6,
    boxSizing: 'border-box',
    borderRadius: radius.xs,
    fontSize: text.sm,
    fontWeight: 500,
    lineHeight: 1,
    whiteSpace: 'nowrap',
  },
  code: {
    height: 18,
    paddingInline: 5,
    fontFamily: font.mono,
    fontSize: text.xs,
    fontWeight: 400,
    fontVariantNumeric: 'tabular-nums',
  },
  // A neutral code sits back from the text beside it.
  quiet: { color: content.secondary, backgroundColor: border.subtle },
})

const tones = stylex.create({
  neutral: { color: content.primary, backgroundColor: background.raised },
  primary: { color: primary.text, backgroundColor: primary.subtle },
  success: { color: state.successForeground, backgroundColor: state.successBackground },
  warning: { color: state.warningForeground, backgroundColor: state.warningBackground },
  error: { color: state.errorForeground, backgroundColor: state.errorBackground },
})
