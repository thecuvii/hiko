import { Schema } from 'effect'
import type { LinkDraft } from './link-draft'
import { LinkInput } from './link.schema'
import { LinkPreview } from './link-preview.schema'
import type { RouteEditorNode } from './route-canvas-types'

type NodeStatus = { incomplete: boolean; error?: string }
const validDestination = Schema.is(LinkInput.fields.destination)
const validPassword = Schema.is(Schema.Struct({ password: LinkInput.fields.password }))
const validExpiry = Schema.is(Schema.Struct({ expiresAt: LinkInput.fields.expiresAt }))
const validPreviewTitle = Schema.is(LinkPreview.fields.title)
const validPreviewDescription = Schema.is(LinkPreview.fields.description)
const validPreviewImage = Schema.is(LinkPreview.fields.image)

function destinationStatus(value: string): NodeStatus {
  const destination = value.trim()
  const error =
    destination && !validDestination(destination)
      ? 'Use an http:// or https:// destination URL without credentials, up to 4096 characters.'
      : undefined
  return { incomplete: !destination || Boolean(error), error }
}

// Save guards and canvas captions share one policy; reasons never include authored destinations or secrets.
export function routeNodeStatus(draft: LinkDraft, node: RouteEditorNode, ruleId?: string): NodeStatus {
  switch (node) {
    case 'destination':
    case 'ios':
    case 'android':
      return destinationStatus(draft[node])
    case 'geo':
      return destinationStatus(draft.geo.find((rule) => rule.id === ruleId)?.destination ?? '')
    case 'password': {
      const protectedLink = Boolean(draft.password) || (draft.passwordProtected && !draft.removePassword)
      const error =
        draft.password && !validPassword({ password: draft.password })
          ? 'Use 8–128 characters for the password.'
          : undefined
      return { incomplete: !protectedLink || Boolean(error), error }
    }
    case 'expiry': {
      const error =
        draft.expiresAt !== null &&
        (!validExpiry({ expiresAt: draft.expiresAt }) ||
          !Number.isFinite(new Date(draft.expiresAt).getTime()))
          ? 'Enter a valid expiry date and time.'
          : undefined
      return { incomplete: draft.expiresAt === null || Boolean(error), error }
    }
    case 'preview': {
      const preview = draft.preview
      let error: string | undefined
      if (preview?.title.trim() && !validPreviewTitle(preview.title))
        error = 'Use 200 characters or fewer for the preview title.'
      else if (preview && !validPreviewDescription(preview.description))
        error = 'Use 500 characters or fewer for the preview description.'
      else if (preview?.image?.trim() && !validPreviewImage(preview.image.trim()))
        error = 'Use a valid http:// or https:// preview image URL, up to 4096 characters after URL encoding.'
      return { incomplete: !preview?.title.trim() || Boolean(error), error }
    }
  }
}
