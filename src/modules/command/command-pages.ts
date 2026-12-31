import type { Permission } from '@/modules/organizations/permissions'

// Every page a command can open, each listed only for roles that may use it.
export const commandPages = [
  { key: 'home', to: '/org/$orgId', label: 'Home', hint: 'Page', keywords: 'recent' },
  { key: 'links', to: '/org/$orgId/links', label: 'Links', hint: 'Page' },
  { key: 'domains', to: '/org/$orgId/domains', label: 'Domains', hint: 'Page' },
  { key: 'analytics', to: '/org/$orgId/analytics', label: 'Analytics', hint: 'Page', keywords: 'clicks' },
  {
    key: 'live',
    to: '/org/$orgId/live',
    label: 'Live',
    hint: 'New tab',
    keywords: 'realtime traffic map activity dashboard',
    permission: 'analytics:read',
  },
  {
    key: 'settings',
    to: '/org/$orgId/settings',
    label: 'Settings',
    hint: 'Page',
    keywords: 'general organization utm templates',
  },
  {
    key: 'members',
    to: '/org/$orgId/settings/members',
    label: 'Members',
    hint: 'Settings',
    keywords: 'people invite',
    permission: 'members:read',
  },
  {
    key: 'api-keys',
    to: '/org/$orgId/settings/api-keys',
    label: 'API keys',
    hint: 'Settings',
    permission: 'keys:write',
  },
  {
    key: 'audit',
    to: '/org/$orgId/settings/audit',
    label: 'Audit',
    hint: 'Settings',
    permission: 'audit:read',
  },
  {
    key: 'account',
    to: '/org/$orgId/settings/account',
    label: 'Account',
    hint: 'Settings',
    keywords: 'profile',
  },
] as const satisfies ReadonlyArray<{
  key: string
  to: string
  label: string
  hint: string
  keywords?: string
  permission?: Permission
}>
export type CommandPageKey = (typeof commandPages)[number]['key']
