import { createContext } from 'react'
import type { LinkRouteEditorServices } from './link-route-editor-services'

export const linkRouteEditorServicesContext = createContext<LinkRouteEditorServices | null>(null)
