import * as stylex from '@stylexjs/stylex'
import type { ReactNode, Ref } from 'react'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { focusRing } from '@/styles/focus-ring'
import { background, effect, radius, space } from '@/styles/tokens.stylex'

// The full-screen canvas shell: a focusable viewport that clips a transformed world, with its controls fixed
// in screen space so they stay reachable however far the camera moves. The consumer owns the camera.
export function CatalogViewport({
  viewportRef,
  worldRef,
  label,
  description,
  controls,
  children,
}: {
  viewportRef: Ref<HTMLDivElement>
  worldRef: Ref<HTMLDivElement>
  label: string
  description: string
  controls: ReactNode
  children: ReactNode
}) {
  return (
    <div
      ref={viewportRef}
      role="region"
      aria-roledescription="canvas"
      aria-label={label}
      aria-describedby="catalog-canvas-description"
      tabIndex={0}
      {...stylex.props(styles.viewport, focusRing.inside)}
    >
      <VisuallyHidden id="catalog-canvas-description">{description}</VisuallyHidden>
      <div ref={worldRef} {...stylex.props(styles.world)}>
        {children}
      </div>
      <div data-catalog-controls {...stylex.props(styles.controls)}>
        {controls}
      </div>
    </div>
  )
}

const styles = stylex.create({
  viewport: {
    position: 'fixed',
    inset: 0,
    // Clipped rather than scrollable, so focus and anchors can never scroll the canvas natively.
    overflow: 'clip',
    // Empty canvas space pans and pinches; previews are scroll containers, so they keep native touch gestures.
    touchAction: 'none',
    backgroundColor: background.canvas,
    cursor: {
      default: 'default',
      ':is([data-space])': 'grab',
      ':is([data-panning])': 'grabbing',
    },
  },
  world: {
    position: 'absolute',
    top: 0,
    left: 0,
    // One group at a time: 4 × 448 or 2 × 960 slots with their 64px gaps, 64px padding and a 1px border on
    // each side.
    width: 2114,
    transformOrigin: '0 0',
  },
  controls: {
    position: 'absolute',
    top: space.lg,
    right: space.lg,
    display: 'flex',
    alignItems: 'center',
    gap: space.xs,
    padding: space.xs,
    borderRadius: radius.lg,
    backgroundColor: background.raised,
    boxShadow: effect.floating,
    cursor: 'default',
  },
})
