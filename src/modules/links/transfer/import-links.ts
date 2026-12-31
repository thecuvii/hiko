import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { errorMessage } from '@/components/ui/error-message'
import { pluralize } from '@/components/ui/pluralize'
import { bulkSummary } from '@/modules/links/bulk-summary'
import { normalizeSlug } from '@/modules/links/normalize-slug'
import { importBatches } from './import-batches'

// The "domainId/slug" keys claimed so far that bear on a batch: the same short codes or their numbered
// variants, which is all a batch can collide with or be suggested.
const reservedFor = (claims: readonly string[], batch: readonly unknown[]) => {
  const slugs = batch.flatMap((row) =>
    typeof row === 'object' &&
    row !== null &&
    'slug' in row &&
    typeof row.slug === 'string' &&
    row.slug.trim()
      ? [normalizeSlug(row.slug)]
      : [],
  )
  return claims
    .filter((key) => {
      const slug = key.slice(key.lastIndexOf('/') + 1)
      return slugs.some((code) => slug === code || slug.startsWith(`${code}-`))
    })
    .slice(0, 2000)
}

// Sends rows in bounded batches so every Worker request stays within its limits. Short codes claimed or
// suggested by earlier batches travel with later ones, so conflicts and suggestions hold across the file.
export const importLinks = async (organizationId: string, rows: unknown[], dryRun: boolean) => {
  const results = []
  const claims: string[] = []
  let offset = 0
  for (const batch of importBatches(rows, dryRun)) {
    const end = offset + batch.length
    try {
      const response = await unwrap(
        api
          .organizations({ organizationId })
          .links.import.post({ links: batch, dryRun, reserved: reservedFor(claims, batch) }),
      )
      results.push(...response.results.map((result) => ({ ...result, row: result.row + offset })))
      claims.push(...response.results.flatMap((result) => (result.claim ? [result.claim] : [])))
    } catch (error) {
      if (dryRun) throw error
      const remaining = rows.length - end
      throw new Error(
        `${bulkSummary('Imported', results)} Import stopped at rows ${offset + 1}–${end}. ` +
          `${errorMessage(error)} This batch may have been saved; check the link list before retrying.` +
          (remaining
            ? ` ${pluralize(remaining, 'link')} ${remaining === 1 ? 'was' : 'were'} not attempted.`
            : ''),
        { cause: error },
      )
    }
    offset = end
  }
  return results
}
