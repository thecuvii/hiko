import { organizations } from '@/modules/organizations/organizations'
import { emptyDraft } from './empty-draft'
import { LinkComposerDuplicate } from './link-composer-duplicate'
import { LinkComposerForm } from './link-composer-form'
import { links } from './links'

// The one new-link composer of the workspace, mounted once in its layout and opened from anywhere.
// Each opening starts fresh from what it was opened with; the form owns its dialog, so it decides
// what Escape closes.
export function LinkComposer() {
  const composer = links.useComposer()
  const canEdit = organizations.useCan('links:write')
  const start = composer.start
  if (!start || !canEdit) return null
  return start.duplicateOf ? (
    <LinkComposerDuplicate key={start.duplicateOf} id={start.duplicateOf} onClose={composer.close} />
  ) : (
    <LinkComposerForm
      key={`${start.destination ?? ''} ${start.domainId ?? ''} ${JSON.stringify(start.suggested ?? null)}`}
      initial={{ ...emptyDraft(start.destination ?? '', start.domainId ?? ''), ...start.suggested }}
      pasted={Boolean(start.destination)}
      suggested={Boolean(start.suggested)}
      onClose={composer.close}
    />
  )
}
