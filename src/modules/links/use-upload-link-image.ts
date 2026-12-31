import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { uploadLinkImage } from './upload-link-image'

export function useUploadLinkImage() {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: (file: File) => uploadLinkImage(organizationId, file),
    meta: { silent: true },
    retry: false,
  })
}
