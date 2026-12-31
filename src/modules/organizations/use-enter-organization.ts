import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { enterOrganization } from './enter-organization'

export function useEnterOrganization() {
  const client = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: (id: string) => enterOrganization(client, router, id),
    meta: { silent: true },
  })
}
