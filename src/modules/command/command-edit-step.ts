import { formatDate } from '@/components/ui/format-date'
import type { TranslatedCommand } from '@/modules/assistant/translated-command'
import { commandPages } from './command-pages'
import type { CommandChoiceStep } from './command-step'

// The deterministic command a read sentence corresponds to, with its fields typed in, so Edit continues by
// hand from there. Filters on several fields start from the first one.
export const commandEditStep = (command: TranslatedCommand): CommandChoiceStep => {
  switch (command.kind) {
    // A change of several parts continues with its first: tags to add, tags to remove, then the expiry.
    case 'change':
      return command.add[0]
        ? { kind: 'tag', query: command.add[0] }
        : command.remove[0]
          ? { kind: 'untag', query: command.remove[0] }
          : command.expiry?.expiresAt
            ? { kind: 'expire', query: formatDate(command.expiry.expiresAt) }
            : { kind: 'root', query: 'Clear expiry' }
    case 'archive':
      return { kind: 'root', query: 'Archive' }
    case 'navigate':
      return { kind: 'root', query: commandPages.find((page) => page.key === command.page)?.label ?? '' }
    case 'create':
      return { kind: 'root', query: command.destination }
    case 'filter':
      return {
        kind: 'root',
        query: command.status
          ? `Show ${command.status} links`
          : command.tag
            ? `Show links tagged ${command.tag}`
            : command.domain
              ? `Show links on ${command.domain.address}`
              : command.creator
                ? `Show links created by ${command.creator.name}`
                : '',
      }
    default:
      return { kind: 'root' }
  }
}
