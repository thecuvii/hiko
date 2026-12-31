import { useState } from 'react'
import { pluralize } from '@/components/ui/pluralize'
import { VisuallyHidden } from '@/components/ui/visually-hidden'

// Announces each assistant draft once, naming the suggestions shown beside the fields when it arrived.
export function LinkSuggestionsStatus({
  draft,
  title,
  tags,
  utm,
}: {
  // The draft these come from; undefined until one arrives, and when the assistant is unavailable.
  draft: object | undefined
  title: string | null
  tags: string[]
  utm: string[]
}) {
  const [announced, setAnnounced] = useState<{ draft: object | undefined; text: string }>({
    draft: undefined,
    text: '',
  })
  // Adjusts the announcement when a new draft arrives, during render rather than in an effect.
  if (draft !== announced.draft) {
    const shown = [
      title && `title ${title}`,
      tags.length > 0 && pluralize(tags.length, 'tag'),
      utm.length > 0 && 'UTM parameters',
    ].filter(Boolean)
    setAnnounced({ draft, text: shown.length ? `Suggestions ready: ${shown.join(', ')}.` : '' })
  }
  return <VisuallyHidden role="status">{announced.text}</VisuallyHidden>
}
