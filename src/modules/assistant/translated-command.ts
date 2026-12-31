import type { CommandPageKey } from '@/modules/command/command-pages'
import type { LinkStatus } from '@/modules/links/link-status.constants'

// One sentence read as a palette command, checked against the organization's data on the server. Unknown
// means the sentence did not map onto a command; it is never a guess. A change adds and removes tags and sets
// the expiry of the links in context in one go; a null expiry leaves it alone, a null expiresAt clears it.
export type TranslatedCommand =
  | { kind: 'unknown' }
  | { kind: 'navigate'; page: CommandPageKey }
  | {
      kind: 'create'
      destination: string
      slug: string
      tags: string[]
      domain: { id: string; address: string } | null
    }
  | { kind: 'archive' }
  | { kind: 'change'; add: string[]; remove: string[]; expiry: { expiresAt: number | null } | null }
  | {
      kind: 'filter'
      status: Exclude<LinkStatus, 'all'> | null
      tag: string | null
      domain: { id: string; address: string } | null
      creator: { id: string; name: string } | null
    }
