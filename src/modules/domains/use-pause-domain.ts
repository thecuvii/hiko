import { useMutation } from '@tanstack/react-query'
import { notify } from '@/components/ui/notify'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { changeDomain } from './change-domain'

// Pauses a domain at once and offers Undo with what the pause stopped. Pausing the default hands the role to
// another domain, so Undo makes it the default again after resuming it.
export function usePauseDomain(id: string) {
  const organizationId = useOrganizationId()
  const meta = { organizationId, invalidates: ['domains', 'links'] }
  const resume = useMutation({
    mutationFn: async (wasDefault: boolean) => {
      await changeDomain(organizationId, id, 'enable')
      if (wasDefault) await changeDomain(organizationId, id, 'default')
    },
    meta,
  })
  return useMutation({
    mutationFn: (_context: { address: string; impact: string; wasDefault: boolean }) =>
      changeDomain(organizationId, id, 'disable'),
    meta,
    // Here rather than at the call site, so Undo is offered even after the menu or dialog that paused it closes.
    onSuccess: (_result, { address, impact, wasDefault }) =>
      notify(`Paused ${address}. ${impact}.`, 'neutral', {
        label: 'Undo',
        onClick: () => resume.mutate(wasDefault),
      }),
  })
}
