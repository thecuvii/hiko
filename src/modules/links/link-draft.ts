import type { LinkPreview } from './link-preview.schema'
import type { LinkWorkflow } from './link-workflow.schema'

export type CountryRuleRow = { id: string; country: string; destination: string }

// A link being written, by the composer or in place on its page. Blank device destinations mean none;
// password is a new one to set, while passwordProtected says whether the stored link has one.
export type LinkDraft = {
  destination: string
  workflow: LinkWorkflow | null
  domainId: string
  slug: string
  title: string
  tags: string[]
  note: string
  expiresAt: number | null
  passwordProtected: boolean
  password: string
  removePassword: boolean
  ios: string
  android: string
  geo: CountryRuleRow[]
  preview: LinkPreview | null
}
