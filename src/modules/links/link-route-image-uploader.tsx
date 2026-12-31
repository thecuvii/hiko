import { useContext, type ComponentProps } from 'react'
import { LinkImageUploadControl } from './link-image-upload-control'
import { LinkImageUploader } from './link-image-uploader'
import { linkRouteEditorServicesContext } from './link-route-editor-services-context'

// Only the command source changes; the catalog and organization use the same upload controls.
export function LinkRouteImageUploader(props: ComponentProps<typeof LinkImageUploader>) {
  const services = useContext(linkRouteEditorServicesContext)
  return services ? (
    <LinkImageUploadControl {...props} upload={services.upload} />
  ) : (
    <LinkImageUploader {...props} />
  )
}
