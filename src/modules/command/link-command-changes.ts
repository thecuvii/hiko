import { linkState } from '@/modules/links/link-state'
import { linkStateLabels } from '@/modules/links/link-state-labels'
import type { LinkRecord } from '@/modules/links/link.schema'
import { normalizeTags } from '@/modules/links/normalize-tags'
import { shortLabel } from '@/modules/links/short-label'
import type { LinkCommand } from './command-step'
import { expiryLabel } from './expiry-label'

const tagList = (tags: readonly string[]) => (tags.length ? tags.join(', ') : 'no tags')
const sameTags = (a: readonly string[], b: readonly string[]) => [...a].sort().join() === [...b].sort().join()

// What a command does to each link, before and after, in the order given; changed is false for links that
// already match. An edit of several fields gives each field that changes its own row, named, under the same
// link.
export const linkCommandChanges = (records: readonly LinkRecord[], command: LinkCommand, now: number) =>
  records.flatMap((link) => {
    const row = { id: link.id, linkId: link.id, subject: shortLabel(link) }
    if (command.action === 'archive')
      return {
        ...row,
        before: linkStateLabels[linkState(link, now)],
        after: linkStateLabels.archived,
        changed: link.archivedAt === null,
      }
    if (command.action === 'expire')
      return {
        ...row,
        before: expiryLabel(link.expiresAt),
        after: expiryLabel(command.expiresAt),
        changed: link.expiresAt !== command.expiresAt,
      }
    if (command.action === 'edit') {
      const tags = normalizeTags([
        ...link.tags.filter((tag) => !command.remove.includes(tag)),
        ...command.add,
      ])
      const expiry = command.expiry
      const fields = [
        !sameTags(tags, link.tags) && {
          ...row,
          id: `${link.id}:tags`,
          before: `tags ${tagList(link.tags)}`,
          after: `tags ${tagList([...tags].sort())}`,
          changed: true,
        },
        expiry !== null &&
          link.expiresAt !== expiry.expiresAt && {
            ...row,
            id: `${link.id}:expires`,
            before: `expires ${expiryLabel(link.expiresAt)}`,
            after: `expires ${expiryLabel(expiry.expiresAt)}`,
            changed: true,
          },
      ].filter((field) => field !== false)
      return fields.length ? fields : { ...row, before: '', after: '', changed: false }
    }
    const has = link.tags.includes(command.tag)
    const after =
      command.action === 'tag'
        ? normalizeTags([...link.tags, command.tag]).sort()
        : link.tags.filter((tag) => tag !== command.tag)
    return {
      ...row,
      before: tagList(link.tags),
      after: tagList(after),
      changed: command.action === 'tag' ? !has : has,
    }
  })
