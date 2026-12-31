import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, live, radius, themes } from '@/styles/tokens.stylex'

// A dark stage for the live screen. On a roomy desktop window it locks to one window tall so its header, controls
// and dashboard share the height budget; the dashboard flexes to fill what is left and lays its map and widgets out
// absolutely. On narrow or short windows it returns to normal document flow, at least a window tall, so nothing is
// ever clipped. It fills the screen in full screen; a bleeding frame drops its corners for a page of its own.
export function LiveAnalyticsFrame({ bleed = false, ...props }: ComponentProps<'div'> & { bleed?: boolean }) {
  return <div {...props} {...stylex.props(themes.dark, styles.root, bleed && styles.bleed)} />
}

// Only a window that is both wide and tall enough earns the contained, single-window-tall stage.
const roomy = '@media (min-width: 1100px) and (min-height: 760px)'

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'clamp(16px, 2vw, 24px)',
    minWidth: 0,
    boxSizing: 'border-box',
    padding: 'clamp(16px, 2vw, 24px)',
    borderRadius: { default: radius.lg, ':fullscreen': 0 },
    backgroundColor: live.stage,
    // Static registration marks give the map stage a restrained reference grid.
    backgroundImage:
      'url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2748%27%20height=%2748%27%20viewBox=%270%200%2048%2048%27%3E%3Cpath%20d=%27M21.5%2024h5M24%2021.5v5%27%20fill=%27none%27%20stroke=%27white%27%20stroke-opacity=%27.05%27%20stroke-width=%271%27/%3E%3C/svg%3E")',
    backgroundSize: '48px 48px',
    backgroundRepeat: 'repeat',
    color: content.primary,
    colorScheme: 'dark',
    // Document flow by default; a fixed window-tall box when roomy or full screen.
    height: { default: 'auto', [roomy]: '100dvh', ':fullscreen': '100dvh' },
    minHeight: { default: '100dvh', [roomy]: 0, ':fullscreen': 0 },
    // Let the dashboard child scroll or crop inside the budget; never clip the flowing layout.
    overflowY: { default: 'visible', [roomy]: 'hidden', ':fullscreen': 'auto' },
  },
  bleed: {
    width: '100%',
    borderRadius: 0,
  },
})
