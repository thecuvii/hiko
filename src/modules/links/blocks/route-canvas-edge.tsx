import * as stylex from '@stylexjs/stylex'
import { useId } from 'react'
import { mergeProps } from '@base-ui/react/merge-props'
import { BaseEdge, EdgeLabelRenderer, Position, getSmoothStepPath, type EdgeProps } from '@xyflow/react'
import { AndroidIcon } from '@/components/icons/android-icon'
import { ExpiryIcon } from '@/components/icons/expiry-icon'
import { IosIcon } from '@/components/icons/ios-icon'
import { PasswordIcon } from '@/components/icons/password-icon'
import { SocialPreviewIcon } from '@/components/icons/social-preview-icon'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { TooltipContent } from '@/components/ui/tooltip-content'
import { TooltipTrigger } from '@/components/ui/tooltip-trigger'
import { focusRing } from '@/styles/focus-ring'
import { background, border, content, effect, primary, radius, space, text } from '@/styles/tokens.stylex'
import { RouteCanvasAddMenu } from '@/modules/links/route-canvas-add-menu'
import type { RouteCanvasFlowEdge } from '@/modules/links/route-canvas-types'

const TRACED = ':is([data-traced="true"])'
const branchIcons: Partial<Record<RouteCanvasFlowEdge['target'], typeof IosIcon>> = {
  ios: IosIcon,
  android: AndroidIcon,
  expired: ExpiryIcon,
  locked: PasswordIcon,
  'social-preview': SocialPreviewIcon,
}
// Hidden handles measure 10px including borders; move their outer anchor 5px inward to meet the card.
const handleInsets: Record<Position, readonly [number, number]> = {
  [Position.Top]: [0, 5],
  [Position.Bottom]: [0, -5],
  [Position.Left]: [5, 0],
  [Position.Right]: [-5, 0],
}

export function RouteCanvasEdge({
  id,
  data,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
}: EdgeProps<RouteCanvasFlowEdge>) {
  const markerId = `route-edge-arrow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const traced = data?.traced
  const BranchIcon = branchIcons[target]
  const [sourceInsetX, sourceInsetY] = handleInsets[sourcePosition]
  const [targetInsetX, targetInsetY] = handleInsets[targetPosition]
  const [path, x, y] = getSmoothStepPath({
    sourceX: sourceX + sourceInsetX,
    sourceY: sourceY + sourceInsetY,
    targetX: targetX + targetInsetX,
    targetY: targetY + targetInsetY,
    sourcePosition,
    targetPosition,
    borderRadius: 12,
    offset: 20,
  })
  const description = data?.description ?? data?.label
  const addMenu =
    data?.insertable && data.onAddRule && data.options?.length ? (
      <RouteCanvasAddMenu
        compact
        options={data.options}
        onAddRule={data.onAddRule}
        render={<Button variant="primary" size="icon-sm" title="Add rule" xstyle={styles.addButton} />}
      />
    ) : null
  return (
    <>
      <g {...stylex.props(styles.connector, traced && styles.traced)}>
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 6 6"
            refX={6}
            refY={3}
            markerWidth={6}
            markerHeight={6}
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path d="M0 0 6 3 0 6Z" {...stylex.props(styles.arrow)} />
          </marker>
        </defs>
        <BaseEdge id={id} path={path} markerEnd={`url(#${markerId})`} {...stylex.props(styles.path)} />
      </g>
      {(data?.label || addMenu) && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
              pointerEvents: 'all',
            }}
            {...mergeProps(stylex.props(styles.label, traced && styles.activeLabel), {
              className: 'nodrag nopan',
            })}
          >
            {data?.label && (
              <Tooltip>
                <TooltipTrigger
                  aria-label={description}
                  render={
                    <span
                      tabIndex={0}
                      data-route-edge-badge=""
                      data-traced={traced}
                      {...stylex.props(styles.badge, focusRing.outside)}
                    />
                  }
                >
                  {BranchIcon && <BranchIcon />}
                  <span {...stylex.props(styles.badgeText)}>{data.label}</span>
                </TooltipTrigger>
                <TooltipContent>{description}</TooltipContent>
              </Tooltip>
            )}
            {addMenu && (data?.label ? <span {...stylex.props(styles.addBeside)}>{addMenu}</span> : addMenu)}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

const styles = stylex.create({
  connector: {
    color: `color-mix(in oklch, ${content.tertiary} 30%, ${background.canvas})`,
    '--xy-edge-stroke': 'currentColor',
    '--xy-edge-stroke-width': '1.25',
  },
  path: {
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  },
  arrow: { fill: 'currentColor', stroke: 'none' },
  traced: { color: primary.border, '--xy-edge-stroke-width': '1.5' },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: space.xs,
    color: content.secondary,
    fontSize: text.sm,
    whiteSpace: 'nowrap',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    maxWidth: 140,
    height: 28,
    boxSizing: 'border-box',
    paddingInline: space.sm,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: { default: border.default, [TRACED]: primary.border },
    borderRadius: radius.md,
    backgroundColor: background.surface,
    fontWeight: 500,
    lineHeight: '26px',
    overflow: 'hidden',
    cursor: 'default',
  },
  badgeText: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' },
  addBeside: {
    position: 'absolute',
    insetInlineStart: `calc(100% + ${space.sm})`,
    top: '50%',
    transform: 'translateY(-50%)',
    display: 'flex',
  },
  addButton: {
    width: 28,
    height: 28,
    paddingInline: 0,
    borderRadius: radius.md,
    color: primary.onAction,
    backgroundColor: {
      default: primary.action,
      ':hover:not(:disabled)': primary.highlight,
      ':is([data-popup-open])': primary.highlight,
      ':active:not(:disabled)': primary.action,
    },
    boxShadow: { default: effect.solid, ':active:not(:disabled)': effect.solidPressed },
  },
  activeLabel: { color: primary.text },
})
