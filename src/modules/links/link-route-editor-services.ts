import type { utmTemplates } from '@/modules/utm-templates/utm-templates'
import type { links } from './links'

// Views receive the same data and commands whether connected to the organization or a local fixture.
export type LinkRouteEditorServices = {
  templates: ReturnType<typeof utmTemplates.useOptions>
  metadata: (destination: string) => ReturnType<typeof links.useMetadata>
  upload: Pick<ReturnType<typeof links.useUploadImage>, 'isPending' | 'error' | 'data' | 'mutateAsync'>
}
