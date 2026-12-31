import { useBlocker } from '@tanstack/react-router'
import { errorMessage } from '@/components/ui/error-message'
import { utmTemplates } from '@/modules/utm-templates/utm-templates'
import { LinkUtmPopoverForm } from './blocks/link-utm-popover-form'
import { LinkDiscardGuard } from './link-discard-guard'
import { LinkUtmTemplateSelect } from './link-utm-template-select'
import type { useLinkUtmEdit } from './use-link-utm-edit'
import { utmFieldBindings } from './utm-field-bindings'

// The UTM fields a list row's chip opens for editors. A save writes only the destination, straight to the link,
// against the version the edit started from; when the link changed elsewhere since, Reload brings in the latest.
export function LinkUtmRowEditor({
  edit,
  onClose,
}: {
  edit: ReturnType<typeof useLinkUtmEdit>
  onClose: () => void
}) {
  const templates = utmTemplates.useOptions()
  const blocker = useBlocker({
    shouldBlockFn: () => edit.dirty,
    enableBeforeUnload: edit.dirty,
    withResolver: true,
  })
  const tooLong = edit.destination.length > 4096
  const problem = edit.conflict
    ? 'This link changed since you opened it'
    : tooLong
      ? 'The destination URL must be 4,096 characters or fewer'
      : edit.error
        ? errorMessage(edit.error)
        : null
  const save = async () => {
    if (await edit.save()) onClose()
  }
  return (
    <>
      <LinkUtmPopoverForm
        template={
          templates.isPending || templates.items.length > 0 ? (
            <LinkUtmTemplateSelect
              destination={edit.destination}
              onDestinationChange={edit.change}
              templates={templates}
              disabled={edit.conflict || edit.saving}
            />
          ) : undefined
        }
        fields={utmFieldBindings(edit.destination, edit.change).fields}
        disabled={edit.conflict}
        pending={edit.saving}
        error={problem}
        submitDisabled={!edit.dirty || edit.conflict || tooLong}
        onSubmit={() => void save()}
        onCancel={onClose}
        onReload={edit.conflict ? edit.discard : undefined}
      />
      {blocker.status === 'blocked' && (
        <LinkDiscardGuard
          title="Leave without saving UTM changes?"
          description="Your parameter edits will be lost"
          stay="Keep editing"
          onStay={() => blocker.reset?.()}
          disabled={edit.saving}
          onDiscard={() => {
            onClose()
            blocker.proceed?.()
          }}
        />
      )}
    </>
  )
}
