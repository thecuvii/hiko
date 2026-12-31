import { Text } from '@/components/ui/text'
import { LinkChange } from '@/modules/links/blocks/link-change'
import { LinkChanges } from '@/modules/links/blocks/link-changes'

// Each link that changes, before and after, under "Will change".
export function CommandWillChange({
  changed,
}: {
  changed: Array<{ id: string; subject: string; before: string; after: string }>
}) {
  return (
    <>
      <Text size="sm">{changed.length ? 'Will change' : 'Nothing to change'}</Text>
      {changed.length > 0 && (
        <LinkChanges aria-label="Will change">
          {changed.map((row) => (
            <LinkChange key={row.id} field={row.subject} before={row.before} after={row.after} />
          ))}
        </LinkChanges>
      )}
    </>
  )
}
