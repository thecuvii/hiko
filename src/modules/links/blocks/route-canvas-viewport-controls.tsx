import * as stylex from '@stylexjs/stylex'
import { AddIcon } from '@/components/icons/add-icon'
import { ArrangeNodesIcon } from '@/components/icons/arrange-nodes-icon'
import { FitViewIcon } from '@/components/icons/fit-view-icon'
import { MinusIcon } from '@/components/icons/minus-icon'
import { Button } from '@/components/ui/button'
import { Popover } from '@/components/ui/popover'
import { PopoverContent } from '@/components/ui/popover-content'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { radius } from '@/styles/tokens.stylex'
import { routeCanvasToolbarStyles } from './route-canvas-toolbar-styles'

export function RouteCanvasViewportControls({
  zoom,
  onZoomOut,
  onResetZoom,
  onZoomIn,
  onFit,
  onArrange,
  disabled = false,
}: {
  zoom: number
  onZoomOut: () => void
  onResetZoom: () => void
  onZoomIn: () => void
  onFit: () => void
  onArrange: () => void
  disabled?: boolean
}) {
  return (
    <div
      data-route-viewport-controls
      role="group"
      aria-label="Canvas viewport"
      {...stylex.props(styles.controls)}
    >
      <Popover>
        <PopoverTrigger
          render={
            <Button size="sm" xstyle={[routeCanvasToolbarStyles.control, routeCanvasToolbarStyles.zoom]} />
          }
          aria-label="Canvas zoom"
          title="Canvas zoom"
        >
          {Math.round(zoom * 100)}%
        </PopoverTrigger>
        <PopoverContent
          data-route-viewport-controls
          data-link-route-editor
          aria-label="Canvas zoom"
          align="center"
          xstyle={styles.zoomPopover}
        >
          <div {...stylex.props(styles.zoomActions)}>
            <Button
              size="icon-sm"
              aria-label="Zoom out"
              title="Zoom out"
              onClick={onZoomOut}
              xstyle={routeCanvasToolbarStyles.control}
            >
              <MinusIcon />
            </Button>
            <Button
              size="sm"
              aria-label="Reset zoom to 100 percent"
              title="Reset zoom to 100 percent"
              onClick={onResetZoom}
              xstyle={[routeCanvasToolbarStyles.control, routeCanvasToolbarStyles.zoom]}
            >
              100%
            </Button>
            <Button
              size="icon-sm"
              aria-label="Zoom in"
              title="Zoom in"
              onClick={onZoomIn}
              xstyle={routeCanvasToolbarStyles.control}
            >
              <AddIcon />
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      <Button
        size="icon-sm"
        aria-label="Fit"
        title="Fit route to canvas"
        onClick={onFit}
        xstyle={routeCanvasToolbarStyles.control}
      >
        <FitViewIcon />
      </Button>
      <Button
        size="icon-sm"
        aria-label="Arrange"
        title="Arrange nodes in fixed execution order"
        disabled={disabled}
        onClick={onArrange}
        xstyle={routeCanvasToolbarStyles.control}
      >
        <ArrangeNodesIcon />
      </Button>
    </div>
  )
}

const styles = stylex.create({
  controls: { display: 'flex', alignItems: 'center', gap: { default: 6, [breakpoints.phone]: 4 } },
  zoomActions: { display: 'flex', alignItems: 'center', gap: 6 },
  zoomPopover: { padding: 8, borderRadius: radius.full },
})
