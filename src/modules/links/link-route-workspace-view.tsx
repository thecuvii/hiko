import { lazy, Suspense, type ComponentProps, type ReactNode } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { LinkRouteWorkspaceCanvas } from '@/modules/links/blocks/link-route-workspace-canvas'
import { LinkRouteWorkspaceContent } from '@/modules/links/blocks/link-route-workspace-content'
import { LinkRouteWorkspaceHeader } from '@/modules/links/blocks/link-route-workspace-header'
import { LinkRouteWorkspaceLoading } from '@/modules/links/blocks/link-route-workspace-loading'
import type { RouteCanvasProps } from './route-canvas-types'

const LinkRouteCanvas = lazy(() =>
  import('./link-route-canvas').then((module) => ({ default: module.LinkRouteCanvas })),
)

// The product and catalog use one workspace; their data and persistence commands stay with the caller.
export function LinkRouteWorkspaceView({
  label,
  status,
  headerActions,
  canvas,
  onClose,
  closingBlocked = false,
  finalFocus,
  onKeyDown,
}: {
  label: string
  status: string
  headerActions?: ReactNode
  canvas: Omit<RouteCanvasProps, 'header'>
  onClose: () => void
  closingBlocked?: boolean
  finalFocus?: ComponentProps<typeof LinkRouteWorkspaceContent>['finalFocus']
  onKeyDown?: ComponentProps<typeof LinkRouteWorkspaceContent>['onKeyDown']
}) {
  return (
    <Dialog
      open
      onOpenChange={(open, details) => {
        if (open) return
        if (closingBlocked) {
          details.cancel()
          return
        }
        if (details.reason === 'escape-key' && canvas.panels.open) {
          details.cancel()
          canvas.panels.close()
          return
        }
        onClose()
      }}
    >
      <LinkRouteWorkspaceContent data-link-route-editor finalFocus={finalFocus} onKeyDown={onKeyDown}>
        <LinkRouteWorkspaceCanvas>
          <Suspense
            fallback={
              <>
                <LinkRouteWorkspaceHeader label={label} status={status} actions={headerActions} />
                <LinkRouteWorkspaceLoading />
              </>
            }
          >
            <LinkRouteCanvas {...canvas} header={{ label, status, actions: headerActions }} />
          </Suspense>
        </LinkRouteWorkspaceCanvas>
      </LinkRouteWorkspaceContent>
    </Dialog>
  )
}
