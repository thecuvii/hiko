import { useStore } from 'zustand'
import type { LinkComposerStart } from './link-composer-store'
import { linkComposerStore } from './link-composer-store'

// Opens and closes the new-link composer; start is null while it is closed.
export function useLinkComposer() {
  return {
    start: useStore(linkComposerStore, (state) => state.start),
    open: (start: LinkComposerStart = {}) => linkComposerStore.setState({ start }),
    close: () => linkComposerStore.setState({ start: null }),
  }
}
