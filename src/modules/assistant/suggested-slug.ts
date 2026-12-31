import { normalizeSlug } from '@/modules/links/normalize-slug'
import { validSlug } from '@/modules/links/valid-slug'

// A short code the model proposed, made into a valid slug ("Summer Sale" becomes "summer-sale"); empty when
// nothing usable is left.
export const suggestedSlug = (value: string) => {
  const slug = normalizeSlug(value)
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24)
  return validSlug(slug) ? slug : ''
}
