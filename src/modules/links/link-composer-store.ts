import { createStore } from 'zustand/vanilla'

// What the new-link composer opens with: a destination and domain to start from, or a link to duplicate.
// Suggested values come from a request the assistant read; they read as suggested until someone edits them.
export type LinkComposerStart = {
  destination?: string
  domainId?: string
  duplicateOf?: string
  suggested?: { slug: string; tags: string[] }
}

// The composer is one surface for the whole workspace; Home, the Links page and Cmd+K open it.
export const linkComposerStore = createStore<{ start: LinkComposerStart | null }>()(() => ({ start: null }))
