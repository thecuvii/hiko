import * as stylex from '@stylexjs/stylex'
import { m } from 'motion/react'
import type { ReactNode } from 'react'
import { background, border, content, effect, radius, space } from '@/styles/tokens.stylex'
import { linkStack } from '@/modules/links/link-stack'
import type { LinkStackPose } from '@/modules/links/link-stack'
import { linkStackTarget } from '@/modules/links/link-stack-target'
import { linkStackTransition } from '@/modules/links/link-stack-transition'

const peekDepth = 1 + linkStack.midDepth / linkStack.perspective
// Projected like the middle sheet it sits on; computed, so it is set inline rather than compiled.
const backHitBox = { top: -linkStack.backHit * peekDepth, height: linkStack.backHit * peekDepth }

// One sheet of a LinkStack. In front it is the dialog's panel; behind, only its peek shows, and the whole sheet
// is a button that brings it forward. The middle sheet also carries the band above it that belongs to the
// sheet behind.
export function LinkStackSheet({
  pose,
  lifted,
  label,
  onPromoteBehind,
  onPromote,
  onSettled,
  children,
}: {
  pose: LinkStackPose
  lifted: boolean
  // Names the sheet while it is behind, such as "Show details".
  label: string
  // Brings forward the sheet behind this one, when this one is in the middle.
  onPromoteBehind?: () => void
  onPromote: () => void
  // Its exit or arrival finished.
  onSettled: () => void
  children: ReactNode
}) {
  const front = pose === 'front' || pose === 'exit'
  const interactive = pose === 'mid' || pose === 'back'
  return (
    <m.div
      initial={false}
      animate={linkStackTarget(pose, lifted)}
      transition={linkStackTransition(pose)}
      onAnimationComplete={() => {
        if (pose === 'exit' || pose === 'arrive') onSettled()
      }}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? label : undefined}
      onClick={interactive ? onPromote : undefined}
      onKeyDown={(event) => {
        if (!interactive || (event.key !== 'Enter' && event.key !== ' ')) return
        event.preventDefault()
        onPromote()
      }}
      {...stylex.props(
        styles.sheet,
        poses[pose],
        front ? styles.front : styles.behind,
        interactive && styles.interactive,
      )}
    >
      {onPromoteBehind && (
        <div
          aria-hidden="true"
          onClick={(event) => {
            event.stopPropagation()
            onPromoteBehind()
          }}
          {...stylex.props(styles.backHit)}
          style={backHitBox}
        />
      )}
      <div inert={!front || undefined} {...stylex.props(styles.content, !front && !lifted && styles.covered)}>
        {children}
      </div>
    </m.div>
  )
}

const styles = stylex.create({
  sheet: {
    position: 'absolute',
    inset: 0,
    boxSizing: 'border-box',
    color: content.primary,
    backgroundColor: background.surface,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: border.default,
    borderRadius: radius.lg,
    transformOrigin: '50% 100%',
  },
  front: { boxShadow: effect.overlay },
  // Behind, a sheet is a quieter surface until it lifts to show its title.
  behind: { backgroundColor: background.subtle },
  interactive: { cursor: 'pointer' },
  backHit: {
    position: 'absolute',
    zIndex: 2,
    insetInline: 0,
    cursor: 'pointer',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.lg,
    height: '100%',
    boxSizing: 'border-box',
    padding: space.xl,
    // The front sheet sets the stack's height up to the viewport; its body scrolls beyond that.
    maxHeight: 'calc(100dvh - 96px)',
    overflow: 'hidden',
    borderRadius: 'inherit',
    transitionProperty: 'opacity',
    transitionDuration: '200ms',
  },
  covered: { opacity: 0 },
})

// Later sheets stack under earlier ones; a leaving sheet stays above the one taking its place.
const poses = stylex.create({
  exit: { zIndex: 5, pointerEvents: 'none' },
  // In the flow, so the stack is as tall as the front sheet's content and every sheet behind matches it.
  front: { zIndex: 3, position: 'relative' },
  mid: { zIndex: 2 },
  back: { zIndex: 1 },
  arrive: { zIndex: 1, pointerEvents: 'none' },
})
