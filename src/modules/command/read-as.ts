import { pluralize } from '@/components/ui/pluralize'
import type { TranslatedCommand } from '@/modules/assistant/translated-command'
import { commandPages } from './command-pages'
import { expiryLabel } from './expiry-label'

// How a command the assistant read is said back in plain words, before anything happens.
export const readAs = (command: TranslatedCommand, count: number) => {
  const links = pluralize(count, 'link')
  switch (command.kind) {
    case 'navigate':
      return `open ${commandPages.find((page) => page.key === command.page)?.label ?? command.page}`
    case 'create':
      return [
        `new link to ${command.destination}`,
        command.domain && `on ${command.domain.address}`,
        command.slug && `short code ${command.slug}`,
        command.tags.length > 0 && `tags ${command.tags.join(', ')}`,
      ]
        .filter(Boolean)
        .join(', ')
    case 'archive':
      return `archive ${links}`
    case 'change': {
      const tags = (list: string[]) => list.map((tag) => `“${tag}”`).join(', ')
      const parts = [
        command.add.length > 0 && `add ${command.add.length === 1 ? 'tag' : 'tags'} ${tags(command.add)}`,
        command.remove.length > 0 &&
          `remove ${command.remove.length === 1 ? 'tag' : 'tags'} ${tags(command.remove)}`,
        command.expiry &&
          (command.expiry.expiresAt === null
            ? 'clear the expiry'
            : `expire at ${expiryLabel(command.expiry.expiresAt)}`),
      ].filter(Boolean)
      return `${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0]} on ${links}`
    }
    case 'filter':
      return [
        `show ${command.status ? `${command.status} ` : ''}links`,
        command.tag && `tagged ${command.tag}`,
        command.domain && `on ${command.domain.address}`,
        command.creator && `created by ${command.creator.name}`,
      ]
        .filter(Boolean)
        .join(' ')
    default:
      return ''
  }
}
