import * as stylex from '@stylexjs/stylex'
import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area'
import type { CSSProperties, ReactNode } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { content, radius } from '@/styles/tokens.stylex'
import { scrollArea } from './scroll-area.stylex'

// A region that scrolls inside its own box. Content fades out toward an edge only while more lies beyond it,
// so nothing reads as cut off, and a thin scrollbar shows while the region is hovered or scrolling. It takes
// the size its parent gives it; contentXstyle lays out what scrolls.
export function ScrollArea({
  children,
  xstyle,
  contentXstyle,
}: {
  children: ReactNode
  xstyle?: stylex.StyleXStyles
  contentXstyle?: stylex.StyleXStyles
}) {
  return (
    <BaseScrollArea.Root {...stylex.props(styles.root, xstyle)}>
      <BaseScrollArea.Viewport {...stylex.props(styles.viewport, focusRing.inside)}>
        <BaseScrollArea.Content {...stylex.props(styles.content, contentXstyle)} style={regionWidth}>
          {children}
        </BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar {...stylex.props(styles.scrollbar)}>
        <BaseScrollArea.Thumb {...stylex.props(styles.thumb)} />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  )
}

// Content takes the region's width instead of its widest line, so long text still truncates; only the
// vertical axis scrolls.
const regionWidth: CSSProperties = { minWidth: 0 }

// Each fade covers at most this much of its edge, `scrollArea.fadeStart` at the top, and shrinks to nothing as
// that edge is reached.
const fadeEnd = '32px'

const styles = stylex.create({
  root: { minWidth: 0, minHeight: 0 },
  // Positioned, so content placed absolutely inside it, such as visually hidden text, scrolls and clips with
  // the rest instead of reaching out past the region.
  viewport: {
    position: 'relative',
    height: '100%',
    overscrollBehavior: 'contain',
    borderRadius: 'inherit',
    maskImage: `linear-gradient(to bottom, transparent, oklch(0 0 0) min(${scrollArea.fadeStart}, var(--scroll-area-overflow-y-start, 0px)), oklch(0 0 0) calc(100% - min(${fadeEnd}, var(--scroll-area-overflow-y-end, 0px))), transparent)`,
  },
  content: { minHeight: '100%' },
  // Like a native scrollbar it keeps the plain cursor, which also marks it as a control of its own.
  scrollbar: {
    display: 'flex',
    cursor: 'default',
    width: 4,
    marginBlock: 8,
    marginInlineEnd: 4,
    opacity: { default: 0, ':is([data-hovering])': 1, ':is([data-scrolling])': 1 },
    transitionProperty: 'opacity',
    transitionDuration: '150ms',
    transitionTimingFunction: 'ease-out',
  },
  thumb: { width: '100%', borderRadius: radius.full, backgroundColor: content.disabled },
})
