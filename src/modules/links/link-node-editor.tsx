import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { LinkCountryRuleEditor } from './link-country-rule-editor'
import type { LinkDraft } from './link-draft'
import { LinkExpiryField } from './link-expiry-field'
import type { LinkNode } from './link-node'
import { LinkPasswordField } from './link-password-field'
import { LinkPreviewEditor } from './link-preview-editor'
import { LinkShortCodeField } from './link-short-code-field'
import { LinkTagPicker } from './link-tag-picker'
import { LinkUrlField } from './link-url-field'
import { LinkUtmEditor } from './link-utm-editor'
import { LinkNodeSubmitted } from './link-node-submitted'

const deviceNote = 'Device destinations take priority over country rules and the default destination'

type Props = {
  node: LinkNode
  // The id of the country rule a geo node stands for.
  rule?: string
  draft: LinkDraft
  onChange: (edit: (draft: LinkDraft) => LinkDraft) => void
  // Domains a short link can move to; only the short link node uses them.
  domains?: ReadonlyArray<{ id: string; address: string }>
  linkId?: string
  slugError?: string | null
  uploading: boolean
  onUploadingChange: (uploading: boolean) => void
  disabled?: boolean
}

// The fields of one node, editing the draft through functional updates so quick edits never race.
export function LinkNodeEditor({ disabled = false, ...props }: Props) {
  // Keep the submitted draft visible while removing editing controls and their open popups.
  return disabled ? (
    <LinkNodeSubmitted
      node={props.node}
      rule={props.rule}
      draft={props.draft}
      domains={props.domains ?? []}
    />
  ) : (
    <EditableLinkNode {...props} />
  )
}

function EditableLinkNode({
  node,
  rule,
  draft,
  onChange,
  domains = [],
  linkId,
  slugError = null,
  uploading,
  onUploadingChange,
}: Omit<Props, 'disabled'>) {
  const set = (patch: Partial<LinkDraft>) => onChange((current) => ({ ...current, ...patch }))
  switch (node) {
    case 'shortLink':
      return (
        <LinkShortCodeField
          domains={domains}
          domainId={draft.domainId}
          slug={draft.slug}
          destination={draft.destination}
          linkId={linkId}
          error={slugError}
          onDomainChange={(domainId) => set({ domainId })}
          onSlugChange={(slug) => set({ slug })}
        />
      )
    case 'title':
      return (
        <Field>
          <FieldLabel>Title</FieldLabel>
          <Input
            name="title"
            maxLength={200}
            placeholder="Shown in lists and analytics"
            value={draft.title}
            onValueChange={(title) => set({ title })}
          />
        </Field>
      )
    case 'tags':
      return (
        <Field>
          <FieldLabel>Tags</FieldLabel>
          <LinkTagPicker value={draft.tags} onChange={(tags) => set({ tags })} />
        </Field>
      )
    case 'note':
      return (
        <Field>
          <FieldLabel>Note</FieldLabel>
          <Textarea
            name="note"
            rows={3}
            maxLength={2000}
            placeholder="Only visible to your organization"
            value={draft.note}
            onValueChange={(note) => set({ note })}
          />
        </Field>
      )
    case 'preview':
      return (
        <LinkPreviewEditor
          destination={draft.destination}
          value={draft.preview}
          onChange={(preview) => set({ preview })}
          protectedLink={Boolean(draft.password || (draft.passwordProtected && !draft.removePassword))}
          uploading={uploading}
          onUploadingChange={onUploadingChange}
          onImageChange={(image) =>
            onChange((current) => ({
              ...current,
              preview: current.preview ? { ...current.preview, image } : null,
            }))
          }
        />
      )
    case 'password':
      return (
        <LinkPasswordField
          passwordProtected={draft.passwordProtected}
          password={draft.password}
          removePassword={draft.removePassword}
          onChange={set}
        />
      )
    case 'expiry':
      return <LinkExpiryField value={draft.expiresAt} onChange={(expiresAt) => set({ expiresAt })} />
    case 'ios':
      return (
        <LinkUrlField
          label="iOS destination"
          placeholder="https://apps.apple.com/…"
          description={deviceNote}
          value={draft.ios}
          onChange={(ios) => set({ ios })}
        />
      )
    case 'android':
      return (
        <LinkUrlField
          label="Android destination"
          placeholder="https://play.google.com/…"
          description={deviceNote}
          value={draft.android}
          onChange={(android) => set({ android })}
        />
      )
    case 'geo': {
      const row = draft.geo.find((item) => item.id === rule)
      return (
        row && (
          <LinkCountryRuleEditor
            row={row}
            taken={draft.geo.map((item) => item.country)}
            onChange={(patch) =>
              onChange((current) => ({
                ...current,
                geo: current.geo.map((item) => (item.id === row.id ? { ...item, ...patch } : item)),
              }))
            }
          />
        )
      )
    }
    case 'destination':
      return (
        <>
          <LinkUrlField
            label="Default destination"
            placeholder="https://example.com/page"
            description="Visitors without a matching rule go here"
            value={draft.destination}
            onChange={(destination) => set({ destination })}
          />
          <LinkUtmEditor
            destination={draft.destination}
            onDestinationChange={(destination) => set({ destination })}
          />
        </>
      )
  }
}
