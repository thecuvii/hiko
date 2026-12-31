import { ArchiveIcon } from '@/components/icons/archive-icon'
import { ExpiryIcon } from '@/components/icons/expiry-icon'
import { TagIcon } from '@/components/icons/tag-icon'
import { UntagIcon } from '@/components/icons/untag-icon'
import { pluralize } from '@/components/ui/pluralize'
import { organizations } from '@/modules/organizations/organizations'
import type { CommandEntry } from './command-entry'
import { useCommandPalette } from './use-command-palette'

// Changes to the links in context. Each opens its choices or goes straight to the preview of what changes;
// nothing is written until Apply.
export function useSelectionCommands(ids: readonly string[]): CommandEntry[] {
  const canEdit = organizations.useCan('links:write')
  const palette = useCommandPalette()
  if (!canEdit || !ids.length) return []
  const hint = pluralize(ids.length, 'link')
  const root = { kind: 'root' } as const
  return [
    {
      id: 'selection:archive',
      label: 'Archive',
      hint,
      icon: <ArchiveIcon />,
      keywords: 'remove stop disable',
      stays: true,
      run: () => palette.go({ kind: 'review', command: { action: 'archive' }, back: root }),
    },
    {
      id: 'selection:tag',
      label: 'Add a tag…',
      hint,
      icon: <TagIcon />,
      keywords: 'tag label',
      stays: true,
      run: () => palette.go({ kind: 'tag' }),
    },
    {
      id: 'selection:untag',
      label: 'Remove a tag…',
      hint,
      icon: <UntagIcon />,
      keywords: 'untag label',
      stays: true,
      run: () => palette.go({ kind: 'untag' }),
    },
    {
      id: 'selection:expire',
      label: 'Set expiry…',
      hint,
      icon: <ExpiryIcon />,
      keywords: 'expire expiration end date',
      stays: true,
      run: () => palette.go({ kind: 'expire' }),
    },
    {
      id: 'selection:clear-expiry',
      label: 'Clear expiry',
      hint,
      icon: <ExpiryIcon />,
      keywords: 'expire expiration never remove',
      stays: true,
      run: () => palette.go({ kind: 'review', command: { action: 'expire', expiresAt: null }, back: root }),
    },
  ]
}
