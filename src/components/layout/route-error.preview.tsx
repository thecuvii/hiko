import { PageFrame } from './page-frame'
import { RouteError } from './route-error'

export default function RouteErrorPreview() {
  return (
    <PageFrame value>
      <RouteError error={new Error('This page could not be loaded.')} />
    </PageFrame>
  )
}
