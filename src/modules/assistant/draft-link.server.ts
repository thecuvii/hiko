import { Effect, Schema } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { normalizeTags } from '@/modules/links/normalize-tags'
import { suggestedSlug } from './suggested-slug'
import { suggestedValue } from './suggested-value'
import { Assistant } from './assistant.service.server'
import { limitAssistant } from './limit-assistant.server'

const Draft = Schema.Struct({
  slug: Schema.String,
  title: Schema.String,
  tags: Schema.Array(Schema.String),
  utm: Schema.Struct({ source: Schema.String, medium: Schema.String, campaign: Schema.String }),
})

const instructions = `You suggest fields for a new short link from its destination page.
Return a short memorable slug (lowercase letters, digits and hyphens, at most 24 characters), a plain title
(at most 70 characters), up to three lowercase single-word tags, and UTM source, medium and campaign values
(lowercase, hyphenated, empty when nothing fits). Use only what the URL, title and description say.`

// Suggestions for the composer; the person decides what to keep, and nothing here overwrites what they typed.
export const draftLink = (
  env: Cloudflare.Env,
  page: { destination: string; title?: string; description?: string },
) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    yield* limitAssistant(env, actor.organizationId)
    const draft = yield* (yield* Assistant).run({
      name: 'draft-link',
      instructions,
      input: JSON.stringify(page),
      schema: Draft,
    })
    return {
      slug: suggestedSlug(draft.slug),
      title: draft.title.trim().slice(0, 70),
      tags: normalizeTags(draft.tags)
        .filter((tag) => tag.length <= 32)
        .slice(0, 3),
      utm: {
        source: suggestedValue(draft.utm.source),
        medium: suggestedValue(draft.utm.medium),
        campaign: suggestedValue(draft.utm.campaign),
      },
    }
  })
