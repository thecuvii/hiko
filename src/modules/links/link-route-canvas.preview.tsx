import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import linearIcon from '@/assets/site-icons/linear.svg?url'
import { draftChanges } from './draft-changes'
import { draftProblem } from './draft-problem'
import { linkChangeImpacts } from './link-change-impacts'
import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'
import { LinkRouteEditorServicesProvider } from './link-route-editor-services-provider'
import { LinkRouteWorkspaceChangesView } from './link-route-workspace-changes-view'
import { LinkRouteWorkspaceView } from './link-route-workspace-view'
import { useEditorKeys } from './use-editor-keys'
import { useLinkNodePanels } from './use-link-node-panels'
import { useLinkRouteDraft } from './use-link-route-draft'
import { useLinkRoutePreviewServices } from './use-link-route-preview-services'

const initialDraft: LinkDraft = {
  destination: 'https://linear.app/launch',
  workflow: null,
  domainId: 'catalog-example',
  slug: 'launch',
  title: 'Product launch',
  tags: [],
  note: '',
  expiresAt: null,
  passwordProtected: false,
  password: '',
  removePassword: false,
  ios: 'https://linear.app/ios',
  android: '',
  geo: [
    { id: 'launch-jp', country: 'JP', destination: 'https://linear.app/ja' },
    { id: 'launch-us', country: 'US', destination: 'https://linear.app/us' },
  ],
  preview: null,
}
const address = 'go.example.com/launch'
const siteIconSource = (hostname: string) => (hostname === 'linear.app' ? linearIcon : undefined)

// Only data and commands are local. All workspace, inspector, field and save markup is production UI.
export default function LinkRouteCanvasPreview() {
  const [open, setOpen] = useState(false)
  const [baseline, setBaseline] = useState(initialDraft)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [version, setVersion] = useState(1)
  const pending = useRef(false)
  const opener = useRef<HTMLButtonElement>(null)
  const editor = useLinkRouteDraft(initialDraft)
  const services = useLinkRoutePreviewServices()
  const panels = useLinkNodePanels()
  const changes = draftChanges(baseline, editor.draft, () => 'go.example.com', editor.added)
  const dirty = changes.length > 0
  const problem = draftProblem(editor.draft, editor.added)
  const impacts = linkChangeImpacts({ changes, problem, label: address })
  const close = () => {
    panels.close()
    setOpen(false)
  }
  const discard = () => {
    if (pending.current || uploading) return
    editor.reset(baseline)
    panels.clear()
  }
  const save = async () => {
    if (!dirty || problem || pending.current || uploading) return
    pending.current = true
    setSaving(true)
    // Local persistence exercises the same pending/clean layout without writing a real link.
    await new Promise<void>((resolve) => setTimeout(resolve, 350))
    const saved = {
      ...editor.draft,
      passwordProtected: Boolean(
        editor.draft.password || (editor.draft.passwordProtected && !editor.draft.removePassword),
      ),
      password: '',
      removePassword: false,
    }
    setBaseline(saved)
    editor.reset(saved)
    setVersion((current) => current + 1)
    setSaving(false)
    pending.current = false
  }
  useEditorKeys(open, save, () => {
    if (panels.open) panels.close()
    else close()
  })
  const addRule = (node: LinkNode) => {
    const key = editor.addRule(node)
    if (key) panels.select(key, true)
  }
  return (
    <>
      <Button
        ref={opener}
        onClick={() => {
          panels.close()
          setOpen(true)
        }}
      >
        Edit route
      </Button>
      {open && (
        <LinkRouteEditorServicesProvider services={services}>
          <LinkRouteWorkspaceView
            label={address}
            status={saving ? 'Saving…' : dirty ? 'Unsaved changes' : 'Saved'}
            finalFocus={opener}
            onClose={close}
            closingBlocked={saving || uploading}
            headerActions={
              dirty ? (
                <LinkRouteWorkspaceChangesView
                  changes={changes}
                  problem={problem}
                  saving={saving}
                  uploading={uploading}
                  onSave={save}
                  onDiscard={discard}
                  {...impacts}
                />
              ) : undefined
            }
            canvas={{
              draft: editor.draft,
              shortAddress: address,
              siteIconSource,
              added: editor.added,
              onChange: editor.change,
              panels,
              edited: changes.map((change) => change.key),
              uploading,
              onUploadingChange: setUploading,
              disabled: saving,
              layoutKey: 'hiko:catalog:route-canvas',
              layoutRevision: version,
              onAddRule: addRule,
              onRemoveRule: editor.removeRule,
              canUndo: editor.canUndo,
              canRedo: editor.canRedo,
              ruleHistory: editor.ruleHistory,
              onUndo: editor.undo,
              onRedo: editor.redo,
            }}
          />
        </LinkRouteEditorServicesProvider>
      )}
    </>
  )
}
