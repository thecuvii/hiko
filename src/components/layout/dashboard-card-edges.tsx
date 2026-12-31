import * as stylex from '@stylexjs/stylex'
import { useContext, type ContextType } from 'react'
import * as m from 'motion/react-m'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { border, primary, radius, space } from '@/styles/tokens.stylex'
import { dashboardTallestRow } from './dashboard-layout'
import { dashboardLeastHeight } from './dashboard-least-height'
import { dashboardResizeContext, type DashboardGrip } from './dashboard-resize-context'
import { resizeDashboardLayout } from './resize-dashboard-layout'

type Resize = NonNullable<ContextType<typeof dashboardResizeContext>>

// What a DashboardCard shows of the edges that resize it; the grid itself reads the pointer. Its bottom edge and
// each side it shares with another card hold still under a finger, so a touch there resizes rather than scrolls,
// except on narrow screens, where cards stack and have no edges.
// The right edge takes keyboard focus for the line it sits on, and the first card of a row its bottom edge for
// the row's height, shown as a line along the card's side, where arrow keys move it. Each bottom corner at the
// foot of a line has a grip that springs in while the pointer is near.
export function DashboardCardEdges({
  title,
  row,
  slot,
  count,
}: {
  title: string
  row: number
  slot: number
  count: number
}) {
  const resize = useContext(dashboardResizeContext)
  if (!resize) return null
  const first = slot === 0
  const last = slot === count - 1
  return (
    <>
      {!first && <div {...stylex.props(styles.edge, styles.left)} />}
      {!last && <Separator resize={resize} label={`${title} width`} row={row} slot={slot} />}
      {first ? (
        <Separator resize={resize} label={`${title} height`} row={row} />
      ) : (
        <div {...stylex.props(styles.edge, styles.bottom)} />
      )}
      {!first && <Grip resize={resize} at={{ row, slot, corner: 'bottomLeft' }} />}
      {!last && <Grip resize={resize} at={{ row, slot, corner: 'bottomRight' }} />}
    </>
  )
}

// The keyboard's handle on an edge: with slot, the line after the card at that place in the row; without, the
// row's height.
function Separator({
  resize,
  label,
  row,
  slot,
}: {
  resize: Resize
  label: string
  row: number
  slot?: number
}) {
  const current = resize.layout.rows[row]
  const across = slot !== undefined
  const total = current.widgets.reduce((sum, widget) => sum + widget.size, 0)
  const least = dashboardLeastHeight(current, resize.minimums)
  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={across ? 'vertical' : 'horizontal'}
      aria-valuenow={across ? Math.round((current.widgets[slot].size / total) * 100) : current.height}
      aria-valuemin={across ? undefined : least}
      aria-valuemax={across ? undefined : dashboardTallestRow}
      {...stylex.props(styles.edge, across ? styles.right : styles.bottom)}
      onKeyDown={(event) => {
        const direction = (across ? columnKeys : rowKeys)[event.key]
        const room = direction ? resize.measure() : null
        if (!direction || !room) return
        event.preventDefault()
        const distance = direction * keyStep
        const handle = across ? { row, line: slot + 1, height: false } : { row, height: true }
        const moved = resizeDashboardLayout(resize.layout, resize.minimums, handle, room, {
          x: distance,
          y: distance,
        })
        resize.commit(moved.layout)
      }}
    />
  )
}

// A short curved bar following the card's rounded corner a little inside it, drawn for the bottom right and
// turned for the bottom left. It springs in from its corner, grows while held, stretches along the drag from
// that corner and strains toward the pointer past a minimum.
function Grip({ resize, at }: { resize: Resize; at: DashboardGrip }) {
  const held = resize.held?.row === at.row && resize.held.slot === at.slot && resize.held.corner === at.corner
  const shown =
    held ||
    (resize.hovered?.row === at.row && resize.hovered.slot === at.slot && resize.hovered.corner === at.corner)
  return (
    <m.div
      aria-hidden="true"
      initial={false}
      animate={{ opacity: shown ? 1 : 0, scale: shown ? (held ? 1.15 : 1) : 0.6 }}
      transition={
        resize.still
          ? { duration: 0 }
          : { opacity: { duration: 0.12 }, scale: { type: 'spring', visualDuration: 0.3, bounce: 0.45 } }
      }
      {...stylex.props(styles.grip, places[at.corner], origins[at.corner])}
    >
      <m.div
        style={{ scaleX: resize.pull.scaleX, scaleY: resize.pull.scaleY }}
        {...stylex.props(styles.fill, origins[at.corner])}
      >
        <m.div
          style={{ transform: resize.pull.strain, transformOrigin: resize.pull.anchor }}
          {...stylex.props(styles.fill)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" {...stylex.props(turns[at.corner])}>
            <path
              d="M8 18H10A8 8 0 0 0 18 10V8"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </m.div>
      </m.div>
    </m.div>
  )
}

const columnKeys: Partial<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1 }
const rowKeys: Partial<Record<string, number>> = { ArrowUp: -1, ArrowDown: 1 }
const keyStep = 32

// An edge reaches this far into its card, further for a finger, and out across the gap beyond it.
const reach = {
  default: `calc(8px + ${space.lg} / 2)`,
  '@media (pointer: coarse)': `calc(12px + ${space.lg} / 2)`,
}
const beyond = `calc(${space.lg} / -2)`

const styles = stylex.create({
  edge: {
    display: { default: null, [breakpoints.content]: 'none' },
    position: 'absolute',
    touchAction: 'none',
    outline: 'none',
  },
  left: { left: beyond, insetBlock: 0, width: reach },
  // The edges that take focus draw it along the straight part of the card's side.
  right: {
    right: beyond,
    insetBlock: 0,
    width: reach,
    backgroundImage: {
      default: null,
      ':focus-visible': `linear-gradient(${primary.border}, ${primary.border})`,
    },
    backgroundRepeat: 'no-repeat',
    backgroundSize: `2px calc(100% - 2 * ${radius.lg})`,
    backgroundPosition: `right calc(${space.lg} / 2) center`,
  },
  bottom: {
    bottom: beyond,
    insetInline: 0,
    height: reach,
    backgroundImage: {
      default: null,
      ':focus-visible': `linear-gradient(${primary.border}, ${primary.border})`,
    },
    backgroundRepeat: 'no-repeat',
    backgroundSize: `calc(100% - 2 * ${radius.lg}) 2px`,
    backgroundPosition: `center bottom calc(${space.lg} / 2)`,
  },
  grip: { position: 'absolute', width: 24, height: 24, color: border.handle, pointerEvents: 'none' },
  fill: { width: '100%', height: '100%' },
})

// Each grip sits in its card's corner and grows and stretches from it.
const places = stylex.create({
  bottomLeft: { bottom: 0, left: 0 },
  bottomRight: { bottom: 0, right: 0 },
})

const origins = stylex.create({
  bottomLeft: { transformOrigin: 'left bottom' },
  bottomRight: { transformOrigin: 'right bottom' },
})

const turns = stylex.create({
  bottomLeft: { display: 'block', transform: 'rotate(90deg)' },
  bottomRight: { display: 'block' },
})
