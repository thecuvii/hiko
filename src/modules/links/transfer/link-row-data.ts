import type { LinkPreview } from '@/modules/links/link-preview.schema'
import type { LinkWorkflow } from '@/modules/links/link-workflow.schema'

// One link as exported, and as accepted by import after parsing CSV or JSON.
export type LinkRowData = {
  hostname: string
  basePath: string
  slug: string
  destination: string
  workflow: LinkWorkflow | null
  passwordProtected: boolean
  ios: string | null
  android: string | null
  geo: Record<string, string>
  preview: LinkPreview | null
  title: string
  note: string
  tags: string[]
  expiresAt: number | null
  archived: boolean
}
