import { RouteIcon } from '@/components/icons/route-icon'
import { useState } from 'react'
import { useBlocker } from '@tanstack/react-router'
import { Section } from '@/components/layout/section'
import { SectionActions } from '@/components/layout/section-actions'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { pluralize } from '@/components/ui/pluralize'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { analytics } from '@/modules/analytics/analytics'
import { ApiError } from '@/modules/api/api-error'
import { errorMessage } from '@/components/ui/error-message'
import { organizations } from '@/modules/organizations/organizations'
import { LinkActivity } from './link-activity'
import { LinkArchivedNotice } from './link-archived-notice'
import { LinkChangesBar } from './link-changes-bar'
import { LinkConflictBar } from './link-conflict-bar'
import { LinkDetailIdentity } from './link-detail-identity'
import { LinkDiscardGuard } from './link-discard-guard'
import { LinkGone } from './link-gone'
import { LinkLog } from './link-log'
import { LinkRouteMap } from './link-route-map'
import { LinkRouteWorkspace } from './link-route-workspace'
import type { LinkNode } from './link-node'
import { LinkRuleMenu } from './link-rule-menu'
import { links } from './links'
import { routeRules } from './route-rules'
import { routeShare } from './route-share'
import { useEditorKeys } from './use-editor-keys'
import { useLinkNodePanels } from './use-link-node-panels'

const slugErrors = ['INVALID_SLUG', 'SLUG_TAKEN']

// One link on one continuous page: what it is in the header, then what its clicks did, where it sends them and
// its log. The header and expanded route editor share one draft and save diff.
export function LinkDetail({
  id,
  open,
}: {
  id: string
  // A node to open when the page opens, such as a failing destination from a deep link.
  open?: 'destination' | 'ios' | 'android'
}) {
  // Sync has every link before the page renders; it only disappears once deleted, here or elsewhere.
  const link = links.useOne(id)
  const address = links.useAddress(id)
  const canEdit = organizations.useCan('links:write')
  const canRead = organizations.useCan('analytics:read')
  const clicks = analytics.useRouteShares(id, canRead)
  const editor = links.useEditor(id)
  const panels = useLinkNodePanels(open)
  const summaryPanels = useLinkNodePanels(open)
  const [routeEditing, setRouteEditing] = useState(Boolean(open))
  const [uploading, setUploading] = useState(false)
  const [discarding, setDiscarding] = useState(false)
  const editable = canEdit && link?.archivedAt === null
  const blocker = useBlocker({
    shouldBlockFn: () => editor.dirty,
    enableBeforeUnload: () => editor.dirty,
    withResolver: true,
  })
  const discard = () => {
    if (uploading || !editor.discard()) return false
    panels.clear()
    return true
  }
  useEditorKeys(
    editable,
    () => {
      if (editor.dirty && !editor.problem && !editor.saving && !uploading) editor.save()
    },
    () => {
      if (editor.saving) return
      if (panels.open) panels.close()
      else if (editor.dirty) setDiscarding(true)
    },
    routeEditing
      ? undefined
      : {
          canUndo: editor.canUndo && !uploading && !editor.saving,
          canRedo: editor.canRedo && !uploading && !editor.saving,
          undo: () => {
            if (!uploading) editor.undo()
          },
          redo: () => {
            if (!uploading) editor.redo()
          },
        },
  )
  const openRoute = (key?: string) => {
    if (key) panels.select(key, true)
    else panels.close()
    setRouteEditing(true)
  }
  const addRule = (node: LinkNode) => {
    const key = editor.addRule(node)
    if (key) openRoute(key)
  }
  if (!link || !address || !editor.draft) return <LinkGone />
  const edited = editor.changes.map((change) => change.key)
  const changes = editor.changes.length
  const onChange = editable ? editor.change : undefined
  const slugError =
    editor.error instanceof ApiError && slugErrors.includes(editor.error.code)
      ? errorMessage(editor.error)
      : null
  // Every click takes the only branch of a route without rules, so a share would say nothing.
  const shares = routeRules(editor.draft, editor.added).length > 0 ? clicks : undefined
  const routeNote = [
    routeShare(shares, 'default') && 'Shares of the last 7 days',
    !canEdit ? 'View only' : !editable && 'Restore to edit',
  ]
    .filter(Boolean)
    .join(' · ')
  return (
    <>
      <LinkDetailIdentity
        id={id}
        draft={editor.draft}
        onChange={onChange}
        panels={panels}
        edited={edited}
        slugError={slugError}
        disabled={editor.saving}
      />
      <LinkArchivedNotice id={id} />
      {canRead && (
        <Section aria-label="Activity">
          <LinkActivity id={id} />
        </Section>
      )}
      <Section aria-label="Route">
        <SectionHeader>
          <SectionTitle icon={<RouteIcon />}>Route</SectionTitle>
          {routeNote && <SectionDescription>{routeNote}</SectionDescription>}
          {onChange && (
            <SectionActions>
              <Button disabled={editor.saving} onClick={() => openRoute()}>
                Edit route
              </Button>
              <LinkRuleMenu
                draft={editor.draft}
                added={editor.added}
                onAddRule={addRule}
                disabled={editor.saving}
              />
            </SectionActions>
          )}
        </SectionHeader>
        <Card>
          <LinkRouteMap
            draft={editor.draft}
            onSelect={editable ? openRoute : undefined}
            panels={summaryPanels}
            added={editor.added}
            edited={edited}
            shares={shares}
            disabled={editor.saving}
          />
        </Card>
      </Section>
      <Section aria-label="Log">
        <LinkLog id={id} />
      </Section>
      {routeEditing && editable ? (
        <LinkRouteWorkspace
          id={id}
          label={address.label}
          editor={editor}
          panels={panels}
          shares={shares}
          uploading={uploading}
          onUploadingChange={setUploading}
          onAddRule={addRule}
          onDiscard={discard}
          onClose={() => {
            panels.close()
            setRouteEditing(false)
          }}
        />
      ) : editor.conflict ? (
        <LinkConflictBar id={id} editor={editor} uploading={uploading} onDiscard={discard} />
      ) : (
        <LinkChangesBar id={id} editor={editor} uploading={uploading} onDiscard={discard} />
      )}
      {/* Present before the bar appears, so each count and a conflict are announced. */}
      <VisuallyHidden role="status">
        {editor.conflict
          ? `${address.label} changed while you were editing, compare theirs and yours`
          : editor.dirty
            ? pluralize(changes, 'unsaved change')
            : ''}
      </VisuallyHidden>
      {blocker.status === 'blocked' ? (
        <LinkDiscardGuard
          title="Leave without saving?"
          description={`${pluralize(changes, 'change')} to ${address.label} will be lost`}
          stay="Stay"
          onStay={() => blocker.reset?.()}
          disabled={editor.saving || uploading}
          onDiscard={() => {
            if (discard()) blocker.proceed?.()
          }}
        />
      ) : (
        discarding && (
          <LinkDiscardGuard
            title={`Discard ${pluralize(changes, 'change')}?`}
            description={`Your edits to ${address.label} are not saved yet`}
            stay="Keep editing"
            onStay={() => setDiscarding(false)}
            disabled={editor.saving || uploading}
            onDiscard={() => {
              if (discard()) setDiscarding(false)
            }}
          />
        )
      )}
    </>
  )
}
