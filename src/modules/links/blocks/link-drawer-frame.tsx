import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { background, border, radius } from '@/styles/tokens.stylex'

// A drawer's two layers: a quiet outer frame with an optional header, then its content on an inner surface.
export function LinkDrawerFrame({
  label,
  header,
  children,
}: {
  label: string
  header?: ReactNode
  children: ReactNode
}) {
  return (
    <section aria-label={label} {...stylex.props(styles.frame)}>
      {header}
      <div {...stylex.props(styles.surface)}>{children}</div>
    </section>
  )
}

const styles = stylex.create({
  frame: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    minHeight: 0,
    height: '100%',
    boxSizing: 'border-box',
    padding: 4,
    borderRadius: `calc(${radius.lg} + 4px)`,
    backgroundColor: background.subtle,
    boxShadow: `inset 0 0 0 1px ${border.subtle}`,
  },
  surface: {
    display: 'flex',
    flexDirection: 'column',
    flex: '1',
    minWidth: 0,
    minHeight: 0,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: background.surface,
    boxShadow: `inset 0 0 0 1px ${border.subtle}`,
  },
})
