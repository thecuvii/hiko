import { useState } from 'react'
import fixtureImage from '@/assets/site-icons/zolplay.png?url&no-inline'
import type { LinkRouteEditorServices } from './link-route-editor-services'
import { publicMetadataUrl } from './public-metadata-url'
import { linkMetadataUnavailableReason } from './link-metadata-unavailable-reason'
import { validateLinkImage } from './validate-link-image'

type MetadataState = Pick<ReturnType<LinkRouteEditorServices['metadata']>, 'data' | 'error' | 'isFetching'>
type UploadState = Pick<LinkRouteEditorServices['upload'], 'isPending' | 'error' | 'data'>

const templates: LinkRouteEditorServices['templates'] = {
  items: [
    {
      id: 'catalog-launch',
      organizationId: 'catalog-example',
      name: 'Product launch',
      source: 'newsletter',
      medium: 'email',
      campaign: 'launch',
      content: 'announcement',
      term: '',
      version: 1,
      createdAt: 0,
      updatedAt: 0,
    },
    {
      id: 'catalog-social',
      organizationId: 'catalog-example',
      name: 'Social campaign',
      source: 'social',
      medium: 'organic',
      campaign: 'launch',
      content: '',
      term: '',
      version: 1,
      createdAt: 0,
      updatedAt: 0,
    },
  ],
  isPending: false,
  error: null,
}

const unreadable = 'This image could not be read. Choose a valid PNG, JPEG or WebP image.'

// Catalog-only services exercise the production controls with fictional local data and no organization I/O.
export function useLinkRoutePreviewServices(): LinkRouteEditorServices {
  const [metadata, setMetadata] = useState<Record<string, MetadataState>>({})
  const [upload, setUpload] = useState<UploadState>({ isPending: false, error: null, data: undefined })

  return {
    templates,
    metadata: (destination) => {
      const target = destination.trim()
      const state = metadata[target]
      return {
        data: state?.data,
        error: state?.error ?? null,
        isFetching: state?.isFetching ?? false,
        canFetch: Boolean(publicMetadataUrl(target)),
        unavailableReason: linkMetadataUnavailableReason(target),
        fetch: (next = target) => {
          const requestTarget = next.trim()
          if (!publicMetadataUrl(requestTarget)) return
          setMetadata((current) => ({
            ...current,
            [requestTarget]: { data: current[requestTarget]?.data, error: null, isFetching: true },
          }))
          void (async () => {
            await new Promise<void>((resolve) => setTimeout(resolve, 180))
            setMetadata((current) => ({
              ...current,
              [requestTarget]: {
                data: {
                  title: 'A new way to bring your work together',
                  description:
                    'Meet the next chapter: a focused space for ideas, projects and the people behind them.',
                  image: new URL(fixtureImage, window.location.href).href,
                },
                error: null,
                isFetching: false,
              },
            }))
          })()
        },
      }
    },
    upload: {
      ...upload,
      mutateAsync: async (file) => {
        setUpload({ isPending: true, error: null, data: undefined })
        try {
          await validateLinkImage(file)
          const image = new URL(fixtureImage, window.location.href).href
          setUpload({ isPending: false, error: null, data: image })
          return image
        } catch (cause) {
          const error = cause instanceof Error ? cause : new Error(unreadable)
          setUpload({ isPending: false, error, data: undefined })
          throw error
        }
      },
    },
  }
}
