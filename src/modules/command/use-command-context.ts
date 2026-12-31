import { useMatches, useParams } from '@tanstack/react-router'
import { links } from '@/modules/links/links'
import { shortLabel } from '@/modules/links/short-label'

const pages: Record<string, string> = {
  '/org/$orgId/': 'Home',
  '/org/$orgId/links/': 'Links',
  '/org/$orgId/links/$linkId': 'Link',
  '/org/$orgId/domains/': 'Domains',
  '/org/$orgId/domains/$domainId': 'Domain',
  '/org/$orgId/analytics': 'Analytics',
  '/org/$orgId/settings/': 'Settings',
  '/org/$orgId/settings/members': 'Members',
  '/org/$orgId/settings/api-keys': 'API keys',
  '/org/$orgId/settings/audit': 'Audit',
  '/org/$orgId/settings/account': 'Account',
}
const none: string[] = []

// The page the palette opened on: the link that is open is in context, and on the Links page the checked
// links shown there are (see CommandLinksSteps). The label names the context, or the page otherwise.
export function useCommandContext() {
  const routeId = useMatches({ select: (matches) => matches.at(-1)?.routeId ?? '' })
  const { linkId, domainId } = useParams({ strict: false })
  const link = links.useOne(linkId)
  return {
    onLinksPage: routeId === '/org/$orgId/links/',
    ids: linkId ? [linkId] : none,
    domainId,
    label: link ? shortLabel(link) : (pages[routeId] ?? 'Workspace'),
    page: pages[routeId] ?? 'Workspace',
  }
}
