import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { validateLinkImage } from './validate-link-image'

export async function uploadLinkImage(organizationId: string, file: File) {
  const type = await validateLinkImage(file)
  const endpoint = api.organizations({ organizationId })['link-image-upload']
  const upload = await unwrap(endpoint.post({ action: 'begin', type, size: file.size }))
  if (upload.action !== 'begin') throw new Error('The image upload could not be prepared.')
  let response: Response
  try {
    response = await fetch(upload.url, {
      method: 'PUT',
      body: file,
      credentials: 'omit',
      headers: { 'Content-Type': type },
    })
  } catch {
    throw new Error('The image upload failed. Check your connection and try again.')
  }
  if (!response.ok) throw new Error('The image upload failed. Choose the image again to retry.')
  const published = await unwrap(endpoint.post({ action: 'complete', id: upload.id }))
  if (published.action !== 'complete') throw new Error('The image could not be published.')
  return published.image
}
