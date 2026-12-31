import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { DeleteIcon } from '@/components/icons/delete-icon'
import { PauseIcon } from '@/components/icons/pause-icon'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogContent } from '@/components/ui/dialog-content'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldGroup } from '@/components/ui/field-group'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { pluralize } from '@/components/ui/pluralize'
import { Spinner } from '@/components/ui/spinner'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { DomainImpact } from './blocks/domain-impact'
import { DomainImpactFigure } from './blocks/domain-impact-figure'
import { DomainImpactRow } from './blocks/domain-impact-row'
import { DomainImpactTitle } from './blocks/domain-impact-title'
import { domainPauseImpact } from './domain-pause-impact'
import { domains } from './domains'
import { formatPerDay } from './format-per-day'

// Shows what deleting a domain breaks over the last 7 days before anything happens, offers pausing as the
// reversible choice, and asks for the address to be typed because deletion cannot be undone. Its links are
// deleted with it. Sample data and an interrupted deletion need no typing. Leaves the deleted domain's page
// for the list once it is gone. Mount it only while open.
export function DeleteDomainDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const organizationId = useOrganizationId()
  const navigate = useNavigate()
  const domain = domains.useOne(id)
  const traffic = domains.useTraffic(id)
  const remove = domains.useDelete(id)
  const pause = domains.usePause(id)
  const [typed, setTyped] = useState('')
  if (!domain) return null
  const count = domain.linkCount
  const example = domain.state === 'example'
  const retrying = domain.state === 'deleting'
  const confirmText = example || retrying ? undefined : domain.address
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {retrying ? `Retry deleting ${domain.address}` : `Delete ${domain.address}?`}
          </DialogTitle>
          <DialogDescription>
            {retrying
              ? 'Removing it from Cloudflare did not finish. Its links are already gone.'
              : example
                ? `Sample data. Its ${pluralize(count, 'example link')} ${count === 1 ? 'is' : 'are'} deleted too.`
                : 'This cannot be undone. Reconnecting it later requires verification again.'}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            remove.mutate(count > 0, {
              onSuccess: () =>
                void navigate({ to: '/org/$orgId/domains', params: { orgId: organizationId } }),
            })
          }}
        >
          <FieldGroup>
            {!example && !retrying && (
              <DomainImpact>
                <DomainImpactTitle>Impact, last 7 days</DomainImpactTitle>
                {count === 0 ? (
                  <DomainImpactRow>No links use this domain.</DomainImpactRow>
                ) : (
                  <>
                    <DomainImpactRow>
                      <span>
                        {domain.serving
                          ? `${pluralize(domain.activeLinkCount, 'link')} stop redirecting`
                          : `${pluralize(count, 'link')}, not redirecting while the domain is not ready`}
                      </span>
                      {traffic && (
                        <DomainImpactFigure>{formatPerDay(traffic.perDay)} go here</DomainImpactFigure>
                      )}
                    </DomainImpactRow>
                    {traffic && traffic.top.length > 0 && (
                      <DomainImpactRow quiet>
                        Top:{' '}
                        {traffic.top
                          .map((link) => `${domain.address}/${link.slug} ${formatPerDay(link.perDay)}`)
                          .join(' · ')}
                      </DomainImpactRow>
                    )}
                    <DomainImpactRow quiet>
                      Printed QR codes that point to these links will break.
                    </DomainImpactRow>
                    <DomainImpactRow quiet>
                      Its {pluralize(count, 'link')} {count === 1 ? 'is' : 'are'} deleted with it. To keep{' '}
                      {count === 1 ? 'it' : 'them'}, move {count === 1 ? 'it' : 'them'} to another domain
                      first.
                    </DomainImpactRow>
                  </>
                )}
              </DomainImpact>
            )}
            {domain.enabled && !example && !retrying && (
              <DomainImpactRow quiet>
                <span>Safer: pausing keeps everything and can be undone.</span>
                <Button
                  size="sm"
                  disabled={pause.isPending}
                  aria-busy={pause.isPending || undefined}
                  onClick={() =>
                    pause.mutate(
                      {
                        address: domain.address,
                        impact: domainPauseImpact(domain, traffic),
                        wasDefault: domain.isDefault,
                      },
                      { onSuccess: onClose },
                    )
                  }
                >
                  {pause.isPending ? (
                    <Spinner>
                      <PauseIcon />
                    </Spinner>
                  ) : (
                    <PauseIcon />
                  )}
                  Pause instead
                </Button>
              </DomainImpactRow>
            )}
            {confirmText && (
              <Field>
                <FieldLabel>Type {confirmText} to confirm</FieldLabel>
                <Input autoComplete="off" spellCheck={false} value={typed} onValueChange={setTyped} />
              </Field>
            )}
            {(remove.error ?? pause.error) && (
              <Alert>
                <AlertDescription>{errorMessage(remove.error ?? pause.error)}</AlertDescription>
              </Alert>
            )}
            <DialogFooter>
              <DialogClose render={<Button />}>Cancel</DialogClose>
              <Button
                type="submit"
                variant="danger"
                aria-busy={remove.isPending || undefined}
                disabled={remove.isPending || (confirmText !== undefined && typed.trim() !== confirmText)}
              >
                {remove.isPending ? (
                  <Spinner>
                    <DeleteIcon />
                  </Spinner>
                ) : (
                  <DeleteIcon />
                )}
                {retrying ? 'Retry deletion' : count > 0 ? 'Delete domain and links' : 'Delete domain'}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
