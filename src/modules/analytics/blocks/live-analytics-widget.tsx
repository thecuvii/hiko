import { useId } from 'react'
import type { ReactNode, RefObject } from 'react'
import * as stylex from '@stylexjs/stylex'
import { focusRing } from '@/styles/focus-ring'
import { live, primary } from '@/styles/tokens.stylex'
import { visuallyHidden } from '@/styles/visually-hidden'
import { liveAnalyticsWidgetStyles } from './live-analytics-widget.stylex'
// Local pointer/keyboard geometry and browser preferences; no entity data, authorization, queries or navigation.
// oxlint-disable-next-line no-restricted-imports
import { useLiveAnalyticsWidget } from './use-live-analytics-widget'

const roomy = '@media (min-width: 1100px) and (min-height: 760px)'
const resizeCurve = 'M48.325320 21.312416 A37.5 37.5 0 0 1 21.312416 48.325320'
const resizeMask =
  'url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2060%2060%27%3E%3Cpath%20d=%27M48.325320%2021.312416%20A37.5%2037.5%200%200%201%2021.312416%2048.325320%27%20fill=%27none%27%20stroke=%27white%27%20stroke-width=%277%27%20stroke-linecap=%27round%27/%3E%3C/svg%3E")'
const resizeOutline =
  'M51.715684 22.181575 A41 41 0 0 1 22.181575 51.715684 A3.5 3.5 0 0 1 20.443257 44.934957 A34 34 0 0 0 44.934957 20.443257 A3.5 3.5 0 0 1 51.715684 22.181575 Z'
const resizeInsetOutline =
  'M50.747008 21.933244 A40 40 0 0 1 21.933244 50.747008 A2.5 2.5 0 0 1 20.691588 45.903632 A35 35 0 0 0 45.903632 20.691588 A2.5 2.5 0 0 1 50.747008 21.933244 Z'
const resizeCorners = [
  { value: 'top-left', label: 'top left', rotation: 180 },
  { value: 'top-right', label: 'top right', rotation: -90 },
  { value: 'bottom-left', label: 'bottom left', rotation: 90 },
  { value: 'bottom-right', label: 'bottom right', rotation: 0 },
] as const

// Only these handles arrange the card; its charts, records and controls retain their own gestures.
export function LiveAnalyticsWidget({
  id,
  label,
  canvasRef,
  storageKey,
  resetVersion,
  minWidth,
  minHeight,
  children,
  xstyle,
}: {
  id: 'overview' | 'trend' | 'activity'
  label: string
  canvasRef: RefObject<HTMLDivElement | null>
  storageKey: string
  resetVersion: number
  minWidth: number
  minHeight: number
  children: ReactNode
  xstyle?: stylex.StyleXStyles
}) {
  const instructions = useId()
  const { ref, enabled, style, active, onMoveKeyDown, onResizeKeyDown, announcement } =
    useLiveAnalyticsWidget({
      id,
      label,
      canvasRef,
      storageKey,
      resetVersion,
      minWidth,
      minHeight,
    })
  return (
    <div
      ref={ref}
      style={style}
      data-live-widget={id}
      data-live-widget-active={active}
      {...stylex.props(stylex.defaultMarker(), styles.root, xstyle)}
    >
      <div aria-hidden="true" {...stylex.props(liveAnalyticsWidgetStyles.surface, styles.plate)} />
      <button
        type="button"
        data-live-widget-move
        aria-label={`Move ${label} widget`}
        aria-describedby={instructions}
        disabled={!enabled}
        onKeyDown={onMoveKeyDown}
        {...stylex.props(styles.handle, styles.move, focusRing.inside)}
      >
        <svg
          width="14"
          height="8"
          viewBox="0 0 14 8"
          fill="currentColor"
          aria-hidden="true"
          {...stylex.props(styles.grip)}
        >
          <circle cx="2" cy="2" r="1" />
          <circle cx="7" cy="2" r="1" />
          <circle cx="12" cy="2" r="1" />
          <circle cx="2" cy="6" r="1" />
          <circle cx="7" cy="6" r="1" />
          <circle cx="12" cy="6" r="1" />
        </svg>
      </button>
      <div {...stylex.props(styles.content)}>{children}</div>
      {resizeCorners.map((corner) => (
        <button
          key={corner.value}
          type="button"
          data-live-widget-resize={corner.value}
          aria-label={`Resize ${label} widget from ${corner.label}`}
          aria-describedby={instructions}
          disabled={!enabled}
          onKeyDown={onResizeKeyDown}
          {...stylex.props(stylex.defaultMarker(), styles.handle, styles.resize, corners[corner.value])}
        >
          <svg
            width="60"
            height="60"
            viewBox="0 0 60 60"
            fill="none"
            aria-hidden="true"
            {...stylex.props(styles.arc)}
          >
            <path d={resizeCurve} strokeWidth="11" strokeLinecap="round" {...stylex.props(styles.arcFocus)} />
          </svg>
          <span aria-hidden="true" {...stylex.props(liveAnalyticsWidgetStyles.material, styles.glass)} />
          <ResizeArcEdges id={`${instructions}-${corner.value}`} corner={corner} />
          <svg
            width="60"
            height="60"
            viewBox="0 0 60 60"
            fill="none"
            aria-hidden="true"
            {...stylex.props(styles.arc, styles.hitArc)}
          >
            <path
              d={resizeCurve}
              stroke="CanvasText"
              strokeWidth="7"
              strokeLinecap="round"
              {...stylex.props(styles.forcedArc)}
            />
            <path
              d={resizeCurve}
              stroke="transparent"
              strokeWidth="36"
              strokeLinecap="round"
              pointerEvents="stroke"
            />
          </svg>
        </button>
      ))}
      <span id={instructions} {...stylex.props(visuallyHidden.root)}>
        Use the arrow keys to move or resize. Hold Shift for larger steps.
      </span>
      <span role="status" aria-live="polite" {...stylex.props(visuallyHidden.root)}>
        {announcement}
      </span>
    </div>
  )
}

// Counterrotation keeps the card's weak top/bottom edge lighting vertical at every corner.
function ResizeArcEdges({ id, corner }: { id: string; corner: (typeof resizeCorners)[number] }) {
  return (
    <svg
      width="60"
      height="60"
      viewBox="0 0 60 60"
      fill="none"
      aria-hidden="true"
      {...stylex.props(styles.arc, styles.arcEdges, edgeDirections[corner.value])}
    >
      <defs>
        <path id={`${id}-outline`} d={resizeOutline} transform={`rotate(${corner.rotation} 30 30)`} />
        <path id={`${id}-inset`} d={resizeInsetOutline} transform={`rotate(${corner.rotation} 30 30)`} />
        <clipPath id={`${id}-border-clip`} clipPathUnits="userSpaceOnUse">
          <use href={`#${id}-outline`} />
        </clipPath>
        <mask
          id={`${id}-top-edge`}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="60"
          height="60"
          {...stylex.props(styles.luminanceMask)}
        >
          <use href={`#${id}-inset`} fill="white" />
          <use href={`#${id}-inset`} fill="black" transform="translate(0 1)" />
        </mask>
        <mask
          id={`${id}-bottom-edge`}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="60"
          height="60"
          {...stylex.props(styles.luminanceMask)}
        >
          <use href={`#${id}-inset`} fill="white" />
          <use href={`#${id}-inset`} fill="black" transform="translate(0 -1)" />
        </mask>
      </defs>
      <use
        href={`#${id}-inset`}
        mask={`url(#${id}-top-edge)`}
        {...stylex.props(liveAnalyticsWidgetStyles.arcTopEdge)}
      />
      <use
        href={`#${id}-inset`}
        mask={`url(#${id}-bottom-edge)`}
        {...stylex.props(liveAnalyticsWidgetStyles.arcBottomEdge)}
      />
      <use
        href={`#${id}-outline`}
        strokeWidth="2"
        clipPath={`url(#${id}-border-clip)`}
        {...stylex.props(liveAnalyticsWidgetStyles.arcBorder)}
      />
    </svg>
  )
}

const styles = stylex.create({
  root: {
    position: 'relative',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    minHeight: 0,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderRadius: 28,
    color: live.glassTextPrimary,
    zIndex: { default: 1, ':focus-within': 3, ':active': 3 },
  },
  plate: {
    position: 'absolute',
    inset: -1,
    boxSizing: 'border-box',
    borderRadius: 28,
    zIndex: -1,
    pointerEvents: 'none',
  },
  content: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    flex: '1 1 auto',
    minWidth: 0,
    minHeight: 0,
  },
  handle: {
    boxSizing: 'border-box',
    display: { default: 'none', [roomy]: 'inline-flex' },
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    borderWidth: 0,
    borderRadius: 8,
    color: {
      default: live.glassTextMuted,
      ':hover': live.glassTextPrimary,
      ':focus-visible': live.glassTextPrimary,
    },
    backgroundColor: 'transparent',
    transitionProperty: 'opacity, color',
    transitionDuration: { default: '100ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    transitionTimingFunction: 'ease-out',
    touchAction: 'none',
    userSelect: 'none',
    zIndex: 1,
  },
  move: {
    position: 'absolute',
    top: 0,
    left: 28,
    right: 28,
    width: 'auto',
    height: 24,
    color: {
      default: live.glassTextMuted,
      ':hover': live.glassTextMuted,
      ':focus-visible': live.glassTextSecondary,
      ':active': live.glassTextSecondary,
    },
    cursor: { default: 'grab', ':active': 'grabbing' },
    opacity: {
      default: 0,
      [stylex.when.ancestor('[data-live-widget-active]')]: 1,
      ':hover': 1,
      ':focus-visible': 1,
      ':active': 1,
      '@media (hover: none), (pointer: coarse)': 1,
    },
  },
  grip: {
    position: 'absolute',
    top: 8,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 14,
    height: 8,
    pointerEvents: 'none',
  },
  resize: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 0,
    pointerEvents: 'none',
    opacity: { default: 0, ':hover': 1, ':focus-visible': 1, ':active': 1 },
    outlineStyle: 'none',
  },
  arc: { position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' },
  hitArc: { overflow: 'hidden' },
  arcEdges: {
    display: { default: 'block', '@media (forced-colors: active)': 'none' },
    transformOrigin: '30px 30px',
  },
  luminanceMask: { maskType: 'luminance' },
  arcFocus: {
    stroke: { default: primary.border, '@media (forced-colors: active)': 'Highlight' },
    opacity: { default: 0, [stylex.when.ancestor(':focus-visible')]: 1 },
    pointerEvents: 'none',
  },
  glass: {
    position: 'absolute',
    inset: 0,
    display: { default: 'block', '@media (forced-colors: active)': 'none' },
    maskImage: resizeMask,
    maskSize: '60px 60px',
    maskPosition: 'center',
    maskRepeat: 'no-repeat',
    pointerEvents: 'none',
  },
  forcedArc: {
    display: { default: 'none', '@media (forced-colors: active)': 'block' },
    pointerEvents: 'none',
  },
})

const corners = stylex.create({
  'top-left': { top: -21, left: -21, transform: 'rotate(180deg)', cursor: 'nwse-resize' },
  'top-right': { top: -21, right: -21, transform: 'rotate(-90deg)', cursor: 'nesw-resize' },
  'bottom-left': { bottom: -21, left: -21, transform: 'rotate(90deg)', cursor: 'nesw-resize' },
  'bottom-right': { bottom: -21, right: -21, transform: 'rotate(0deg)', cursor: 'nwse-resize' },
})

const edgeDirections = stylex.create({
  'top-left': { transform: 'rotate(-180deg)' },
  'top-right': { transform: 'rotate(90deg)' },
  'bottom-left': { transform: 'rotate(-90deg)' },
  'bottom-right': { transform: 'rotate(0deg)' },
})
