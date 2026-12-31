import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { border, content, primary, space, text } from '@/styles/tokens.stylex'
// A notice about the whole workspace across the top of an AppShell; pass it as the shell's `banner`.
// Compose an icon, a sentence and an optional AppShellBannerAction, which wraps below the sentence on phones.
export function AppShellBanner({
  retained = false,
  ...props
}: ComponentProps<'div'> & { retained?: boolean }) {
  return <div role="region" {...props} {...stylex.props(styles.banner, retained && styles.retained)} />
}

const styles = stylex.create({
  banner: {
    gridColumn: '1 / -1',
    position: { default: 'sticky', [breakpoints.phone]: 'static' },
    top: 0,
    zIndex: 2,
    display: 'grid',
    gridTemplateColumns: {
      default: '18px minmax(0, max-content) auto',
      [breakpoints.phone]: '18px minmax(0, 1fr)',
    },
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
    minHeight: 36,
    paddingInline: space.lg,
    paddingBlock: { default: 0, [breakpoints.phone]: space.sm },
    boxSizing: 'border-box',
    fontSize: text.sm,
    color: content.primary,
    backgroundColor: primary.subtle,
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: border.subtle,
  },
  // A failed first domain read cannot predict example presence. Keep its retry/recovered row the same
  // size, including the phone's separate message and action tracks, until explicitly dismissed.
  retained: {
    height: { default: 36, [breakpoints.phone]: 93 },
    gridTemplateRows: { default: 'auto', [breakpoints.phone]: '36px 28px' },
    overflowY: 'auto',
  },
})
