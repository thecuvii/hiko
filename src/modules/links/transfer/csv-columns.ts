import type { LinkRowData } from './link-row-data'
import { formatISO, isValid, parseISO } from 'date-fns'

const time = (value: string) => {
  if (!value) return null
  const parsed = parseISO(value)
  // Unreadable dates reach the server as text, which reports them per row.
  return isValid(parsed) ? parsed.getTime() : value
}
const text = (
  header: string,
  key: 'hostname' | 'basePath' | 'slug' | 'destination' | 'title' | 'note',
  label: string,
  aliases: string[] = [],
) => ({
  header,
  key,
  label,
  aliases,
  get: (row: LinkRowData) => row[key],
  parse: (value: string) => ({ [key]: value }),
})
const json = (value: string): unknown => {
  try {
    return JSON.parse(value)
  } catch {
    // Invalid cells reach the server so preview can name the affected row and column.
    return value
  }
}

// Exported in this order; imports detect these headers, their keys and common aliases in any order.
// Each column says which field it fills (key) and how import offers it (label).
export const csvColumns = [
  {
    header: 'workflow',
    key: 'workflow',
    label: 'Workflow',
    aliases: [],
    get: (row: LinkRowData) => (row.workflow === null ? '' : JSON.stringify(row.workflow)),
    parse: (value: string) => (value ? { workflow: json(value) } : {}),
  },
  text('hostname', 'hostname', 'Domain', ['domain', 'host']),
  text('base_path', 'basePath', 'Base path', ['path_prefix']),
  text('slug', 'slug', 'Short code', ['code', 'short_code', 'key', 'alias', 'back_half']),
  text('destination', 'destination', 'Destination', ['url', 'long_url', 'target', 'link', 'original_url']),
  {
    header: 'password_protected',
    key: 'passwordProtected',
    label: 'Password protected',
    aliases: ['protected'],
    get: (row: LinkRowData) => (row.passwordProtected ? 'true' : 'false'),
    parse: (value: string) => ({
      // Invalid markers must fail row validation, never silently remove protection.
      passwordProtected: ['true', 'yes', '1'].includes(value.toLowerCase())
        ? true
        : ['', 'false', 'no', '0'].includes(value.toLowerCase())
          ? false
          : value,
    }),
  },
  {
    // Write-only: owners can fill this column to import protected links with a new password.
    header: 'password',
    key: 'password',
    label: 'Password',
    aliases: [],
    get: () => '',
    parse: (value: string) => (value ? { password: value } : {}),
  },
  {
    header: 'ios',
    key: 'ios',
    label: 'iOS destination',
    aliases: ['ios_url'],
    get: (row: LinkRowData) => row.ios ?? '',
    parse: (value: string) => ({ ios: value || null }),
  },
  {
    header: 'android',
    key: 'android',
    label: 'Android destination',
    aliases: ['android_url'],
    get: (row: LinkRowData) => row.android ?? '',
    parse: (value: string) => ({ android: value || null }),
  },
  {
    header: 'geo',
    key: 'geo',
    label: 'Country rules',
    aliases: ['countries'],
    get: (row: LinkRowData) => JSON.stringify(row.geo),
    parse: (value: string) => ({ geo: value ? json(value) : {} }),
  },
  {
    header: 'preview',
    key: 'preview',
    label: 'Social preview',
    aliases: ['social_preview'],
    get: (row: LinkRowData) => (row.preview === null ? '' : JSON.stringify(row.preview)),
    parse: (value: string) => ({ preview: value ? json(value) : null }),
  },
  text('title', 'title', 'Title', ['name']),
  text('note', 'note', 'Note', ['notes', 'description', 'comment']),
  {
    header: 'tags',
    key: 'tags',
    label: 'Tags',
    aliases: ['tag', 'labels'],
    get: (row: LinkRowData) => JSON.stringify(row.tags),
    // Exports write a JSON list; other tools often separate tags with commas, semicolons or bars.
    parse: (value: string) => ({
      tags: !value
        ? []
        : value.startsWith('[')
          ? json(value)
          : value
              .split(/[,;|]/)
              .map((tag) => tag.trim())
              .filter(Boolean),
    }),
  },
  {
    header: 'expires_at',
    key: 'expiresAt',
    label: 'Expiry',
    aliases: ['expires', 'expiry', 'expiration', 'expire_at'],
    get: (row: LinkRowData) => (row.expiresAt ? formatISO(row.expiresAt) : ''),
    parse: (value: string) => ({ expiresAt: time(value) }),
  },
  {
    header: 'archived',
    key: 'archived',
    label: 'Archived',
    aliases: [],
    get: (row: LinkRowData) => (row.archived ? 'true' : 'false'),
    parse: (value: string) => ({ archived: ['true', 'yes', '1'].includes(value.toLowerCase()) }),
  },
]
