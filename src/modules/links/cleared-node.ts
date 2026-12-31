import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'

// The draft fields that take a rule off the route; a stored password is removed on save.
export const clearedNode = (node: LinkNode, draft: LinkDraft): Partial<LinkDraft> => {
  switch (node) {
    case 'preview':
      return { preview: null }
    case 'password':
      return { password: '', removePassword: draft.passwordProtected }
    case 'expiry':
      return { expiresAt: null }
    case 'ios':
      return { ios: '' }
    case 'android':
      return { android: '' }
    case 'geo':
      return { geo: [] }
    case 'note':
      return { note: '' }
    default:
      return {}
  }
}
