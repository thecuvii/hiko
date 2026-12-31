import type { ComponentProps } from 'react'
import type { LinkDraft } from './link-draft'
import { LinkNodeEditor } from './link-node-editor'
import { LinkNodeSubmitted } from './link-node-submitted'
import { LinkRouteCountryField } from './link-route-country-field'
import { LinkRouteExpiryField } from './link-route-expiry-field'
import { LinkRoutePasswordField } from './link-route-password-field'
import { LinkRoutePreviewEditor } from './link-route-preview-editor'
import { LinkRouteUrlField } from './link-route-url-field'
import { LinkRouteUtmEditor } from './link-route-utm-editor'
import { RouteInspectorSection } from '@/modules/links/blocks/route-inspector-section'

export function LinkRouteNodeEditor(props: ComponentProps<typeof LinkNodeEditor>) {
  const { node, rule, draft, onChange, disabled, uploading, onUploadingChange } = props
  if (disabled)
    return <LinkNodeSubmitted node={node} rule={rule} draft={draft} domains={props.domains ?? []} />

  const set = (patch: Partial<LinkDraft>) => onChange((current) => ({ ...current, ...patch }))
  switch (node) {
    case 'expiry':
      return <LinkRouteExpiryField value={draft.expiresAt} onChange={(expiresAt) => set({ expiresAt })} />
    case 'password':
      return (
        <LinkRoutePasswordField
          passwordProtected={draft.passwordProtected}
          password={draft.password}
          removePassword={draft.removePassword}
          onChange={set}
        />
      )
    case 'preview':
      return (
        <LinkRoutePreviewEditor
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
    case 'ios':
    case 'android':
      return (
        <RouteInspectorSection title="Destination">
          <LinkRouteUrlField
            label={node === 'ios' ? 'iOS destination' : 'Android destination'}
            value={draft[node]}
            placeholder={node === 'ios' ? 'https://apps.apple.com/…' : 'https://play.google.com/…'}
            onChange={(destination) => set({ [node]: destination })}
          />
        </RouteInspectorSection>
      )
    case 'geo': {
      const row = draft.geo.find((item) => item.id === rule)
      return row ? (
        <LinkRouteCountryField
          row={row}
          taken={draft.geo.map((item) => item.country)}
          onChange={(patch) =>
            onChange((current) => ({
              ...current,
              geo: current.geo.map((item) => (item.id === row.id ? { ...item, ...patch } : item)),
            }))
          }
        />
      ) : null
    }
    case 'destination':
      return (
        <>
          <RouteInspectorSection title="Destination">
            <LinkRouteUrlField
              label="Default destination"
              value={draft.destination}
              onChange={(destination) => set({ destination })}
            />
          </RouteInspectorSection>
          <LinkRouteUtmEditor
            destination={draft.destination}
            onDestinationChange={(destination) => set({ destination })}
          />
        </>
      )
    default:
      return <LinkNodeEditor {...props} />
  }
}
