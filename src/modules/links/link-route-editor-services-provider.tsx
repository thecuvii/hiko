import type { ReactNode } from 'react'
import type { LinkRouteEditorServices } from './link-route-editor-services'
import { linkRouteEditorServicesContext as LinkRouteEditorServicesContext } from './link-route-editor-services-context'

export function LinkRouteEditorServicesProvider({
  services,
  children,
}: {
  services: LinkRouteEditorServices
  children: ReactNode
}) {
  return <LinkRouteEditorServicesContext value={services}>{children}</LinkRouteEditorServicesContext>
}
