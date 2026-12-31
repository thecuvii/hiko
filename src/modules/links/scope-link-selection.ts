import { linkComposerStore } from './link-composer-store'
import { linkSelectionStore } from './link-selection-store'

let scope: string | undefined

// Checked links and composer drafts belong to the organization they started in; opening another resets them.
export const scopeLinkSelection = (organizationId: string) => {
  if (scope !== undefined && scope !== organizationId) {
    linkSelectionStore.setState({ ids: [], anchor: null })
    linkComposerStore.setState({ start: null })
  }
  scope = organizationId
}
