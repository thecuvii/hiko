import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { background, live, primary, state, text } from '@/styles/tokens.stylex'

// A static mark describes refresh mode without implying that new events are arriving.
export function LiveAnalyticsSignal({
  tone = 'idle',
  children,
  xstyle,
}: {
  tone?: 'live' | 'idle' | 'warning'
  children: ReactNode
  xstyle?: stylex.StyleXStyles
}) {
  return (
    <span {...stylex.props(styles.signal, tones[tone], xstyle)}>
      <span aria-hidden="true" {...stylex.props(styles.mark)}>
        <span {...stylex.props(styles.dot, tone === 'live' && styles.liveDot)} />
      </span>
      {children}
    </span>
  )
}

const styles = stylex.create({
  signal: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    fontFamily: 'inherit',
    fontSize: text.xs,
    lineHeight: 1.4,
    letterSpacing: 0,
    textTransform: 'none',
    whiteSpace: 'nowrap',
  },
  mark: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 10,
    height: 10,
    flexShrink: 0,
  },
  dot: { width: 6, height: 6, borderRadius: '50%', backgroundColor: 'currentColor' },
  liveDot: {
    position: 'relative',
    width: 10,
    height: 10,
    backgroundColor: 'color-mix(in oklch, currentColor 85%, transparent)',
    outline: `1px solid color-mix(in oklch, currentColor 60%, ${background.canvas})`,
    outlineOffset: -1,
    boxShadow:
      '0 21px 8px color-mix(in oklch, currentColor 3%, transparent), 0 12px 7px color-mix(in oklch, currentColor 8%, transparent), 0 5px 5px color-mix(in oklch, currentColor 14%, transparent), 0 1px 3px color-mix(in oklch, currentColor 17%, transparent)',
    '::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      padding: 1,
      borderRadius: 'inherit',
      backgroundImage: `linear-gradient(180deg, ${live.signalSheenTop}, transparent, ${live.signalSheenBottom})`,
      maskImage: 'linear-gradient(oklch(1 0 0) 0 0), linear-gradient(oklch(1 0 0) 0 0)',
      maskClip: 'content-box, border-box',
      maskComposite: 'exclude',
      opacity: 0.85,
      pointerEvents: 'none',
    },
  },
})

const tones = stylex.create({
  live: { color: primary.border },
  idle: { color: live.glassTextMuted },
  warning: { color: state.warningForeground },
})
