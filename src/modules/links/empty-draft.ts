import type { LinkDraft } from './link-draft'

// A new link that only knows where it goes and which domain it starts on.
export const emptyDraft = (destination: string, domainId: string): LinkDraft => ({
  destination,
  workflow: null,
  domainId,
  slug: '',
  title: '',
  tags: [],
  note: '',
  expiresAt: null,
  passwordProtected: false,
  password: '',
  removePassword: false,
  ios: '',
  android: '',
  geo: [],
  preview: null,
})
