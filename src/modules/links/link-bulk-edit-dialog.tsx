import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { Fieldset } from '@/components/ui/fieldset'
import { pluralize } from '@/components/ui/pluralize'
import { Spinner } from '@/components/ui/spinner'
import { Text } from '@/components/ui/text'
import { LinkBulkEditContent } from '@/modules/links/blocks/link-bulk-edit-content'
import { LinkBulkEditRow } from '@/modules/links/blocks/link-bulk-edit-row'
import { BulkDestinationFields } from './bulk-destination-fields'
import { emptyBulkDestinationDraft } from './bulk-destination-draft'
import { bulkDestinationPreview } from './bulk-destination-preview'
import { BulkUtmFields } from './bulk-utm-fields'
import { bulkSummary } from './bulk-summary'
import type { LinkRecord } from './link.schema'
import { links } from './links'

type Result = { ok: true; changed?: boolean } | { ok: false; error: string }
type Change = ReturnType<typeof links.useChangeDestinations>
type Preview = ReturnType<typeof bulkDestinationPreview>

const reviewSummary = (rows: Preview, save: Change['save'], undo: Change['undo']) => {
  if (save.isError)
    return 'The result could not be confirmed. Some links may have been saved. Close and reload links before another edit; this request will not be retried.'
  if (undo.data) return `${save.data?.summary} ${bulkSummary('Reverted', undo.data)}`
  if (save.data) return save.data.summary
  const changed = rows.filter((row) => row.changed).length
  const invalid = rows.filter((row) => row.error).length
  return `${pluralize(changed, 'link')} will change · ${rows.length - changed - invalid} unchanged · ${invalid} invalid`
}

const rowStatus = (
  row: Preview[number],
  result: Result | undefined,
  undone: Result | undefined,
  unknown: boolean,
) => {
  if (undone) return undone.ok ? 'Reverted' : `Undo failed: ${undone.error}`
  if (result) return result.ok ? (result.changed ? 'Saved' : 'No change') : `Failed: ${result.error}`
  if (row.error) return `Invalid: ${row.error}`
  if (!row.changed) return 'No change'
  return unknown ? 'Outcome unknown' : 'Will change'
}

// Records are an opening snapshot. Refreshes never replace the user's reviewed versions or Undo baseline.
export function LinkBulkEditDialog({
  records,
  onClose,
  returnFocus,
}: {
  records: LinkRecord[]
  onClose: () => void
  returnFocus: RefObject<HTMLButtonElement | null>
}) {
  const [draft, setDraft] = useState(emptyBulkDestinationDraft)
  const [reviewing, setReviewing] = useState(false)
  const submitted = useRef(false)
  const { save, undo, revert } = links.useChangeDestinations()
  const rows = bulkDestinationPreview(records, draft)
  const changed = rows.filter((row) => row.changed)
  const finished = save.isSuccess || save.isError
  const reviewHeading = useRef<HTMLParagraphElement>(null)
  // Step changes remove the active button; move keyboard focus to the new review/result summary.
  useEffect(() => {
    if (reviewing) reviewHeading.current?.focus()
  }, [reviewing, finished, undo.isSuccess, undo.isError])
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !save.isPending && !undo.isPending) onClose()
      }}
    >
      <LinkBulkEditContent finalFocus={returnFocus}>
        <DialogHeader>
          <DialogTitle>
            {finished
              ? 'Bulk edit results'
              : reviewing
                ? 'Review destination changes'
                : 'Edit destinations and UTM'}
          </DialogTitle>
          <DialogDescription>
            {pluralize(records.length, 'selected link')}. Only default destinations change. Device and country
            destinations stay as they are.
          </DialogDescription>
        </DialogHeader>
        {!reviewing ? (
          <>
            <BulkDestinationFields draft={draft} onChange={setDraft} />
            <BulkUtmFields value={draft.utm} onChange={(utm) => setDraft({ ...draft, utm })} />
            <DialogFooter>
              <DialogClose render={<Button />}>Cancel</DialogClose>
              <Button variant="primary" onClick={() => setReviewing(true)}>
                Review changes
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <Text role="status" tabIndex={-1} ref={reviewHeading}>
              {reviewSummary(rows, save, undo)}
            </Text>
            {!finished && (
              <Text size="sm">
                Review every URL below. Only valid, changed links will be saved. Later edits cause a conflict
                instead of being overwritten.
              </Text>
            )}
            {undo.error && (
              <Alert>
                <AlertDescription>
                  Undo could not be confirmed. Reload links before another edit.
                </AlertDescription>
              </Alert>
            )}
            <Fieldset aria-label="Per-link changes">
              {rows.map((row) => {
                const result = save.data?.results.find((item) => item.id === row.record.id)
                const undone = undo.data?.find((item) => item.id === row.record.id)
                return (
                  <LinkBulkEditRow
                    key={row.record.id}
                    address={`${row.record.hostname}${row.record.basePath}/${row.record.slug}`}
                    before={row.record.destination}
                    after={row.error ? undefined : row.destination}
                    afterLabel={finished ? 'Requested' : 'After'}
                    status={<Text size="sm">{rowStatus(row, result, undone, save.isError)}</Text>}
                  />
                )
              })}
            </Fieldset>
            <DialogFooter>
              {finished ? (
                <>
                  {!!save.data?.revert.length && undo.isIdle && (
                    <Button onClick={revert}>Undo saved changes</Button>
                  )}
                  <DialogClose render={<Button variant="primary" disabled={undo.isPending} />}>
                    Done
                  </DialogClose>
                </>
              ) : (
                <>
                  <Button disabled={save.isPending} onClick={() => setReviewing(false)}>
                    Back
                  </Button>
                  <Button
                    variant="primary"
                    disabled={!changed.length || changed.length > 100 || save.isPending}
                    aria-busy={save.isPending}
                    onClick={() => {
                      if (submitted.current) return
                      submitted.current = true
                      save.mutate(
                        changed.map(({ record, destination }) => ({
                          id: record.id,
                          version: record.version,
                          destination,
                          before: record.destination,
                        })),
                      )
                    }}
                  >
                    {save.isPending && <Spinner />}Save {pluralize(changed.length, 'link')}
                  </Button>
                </>
              )}
            </DialogFooter>
          </>
        )}
      </LinkBulkEditContent>
    </Dialog>
  )
}
