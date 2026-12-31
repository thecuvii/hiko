import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { linkKeys } from './links.query'
import { normalizeSlug } from './normalize-slug'
import { randomSlug } from './random-slug'
import { slugCandidates } from './slug-candidates'
import { slugCheckQueryOptions } from './slug-check.query'

const randomAttempts = 3

// The next free short code after the current one, cycling through readable ideas before random codes. Each
// check lands in the slug check cache, so the field reads as available at once; null when none is free.
export function useSuggestSlug(domainId: string, linkId?: string) {
  const organizationId = useOrganizationId()
  const client = useQueryClient()
  return useMutation({
    // A new domain resets the hook, so a suggestion checked against the previous one is dropped.
    mutationKey: [...linkKeys.all(organizationId), 'suggest-slug', domainId, linkId],
    mutationFn: async ({ current, ...input }: Parameters<typeof slugCandidates>[0] & { current: string }) => {
      const candidates = slugCandidates(input)
      const index = candidates.indexOf(normalizeSlug(current))
      const ordered = [...candidates.slice(index + 1), ...candidates.slice(0, Math.max(index, 0))]
      for (const slug of [...ordered, ...Array.from({ length: randomAttempts }, randomSlug)]) {
        const check = await client.fetchQuery(slugCheckQueryOptions(organizationId, domainId, slug, linkId))
        if (check.available) return slug
      }
      return null
    },
    meta: { silent: true },
    retry: false,
  })
}
