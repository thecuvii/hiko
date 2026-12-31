import { useId } from 'react'
import { LinkFieldSuggestions } from './blocks/link-field-suggestions'
import { LinkSuggestion } from './blocks/link-suggestion'

// The assistant's tags under the tags field, each added with a click. Taking one moves focus to the next,
// and to the field once none is left.
export function LinkSuggestedTags({
  tags,
  onTag,
}: {
  tags: string[]
  onTag: (tag: string, focusField: boolean) => void
}) {
  const id = useId()
  if (!tags.length) return null
  return (
    <LinkFieldSuggestions label="Tags">
      {tags.map((tag, index) => (
        <LinkSuggestion
          key={tag}
          id={`${id}-tag-${index}`}
          aria-label={`Add suggested tag ${tag}`}
          onClick={() => {
            const next = index + 1 < tags.length ? index + 1 : index - 1
            // The next chip keeps its place until this one is removed, so focus can move first.
            document.getElementById(`${id}-tag-${next}`)?.focus()
            onTag(tag, next < 0)
          }}
        >
          {tag}
        </LinkSuggestion>
      ))}
    </LinkFieldSuggestions>
  )
}
