import { useState } from 'react'
import { AddIcon } from '@/components/icons/add-icon'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { DialogClose } from '@/components/ui/dialog-close'
import { DialogDescription } from '@/components/ui/dialog-description'
import { DialogFooter } from '@/components/ui/dialog-footer'
import { DialogHeader } from '@/components/ui/dialog-header'
import { DialogTitle } from '@/components/ui/dialog-title'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldGroup } from '@/components/ui/field-group'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { Spinner } from '@/components/ui/spinner'
import { useDebouncedCallback } from '@/components/ui/use-debounced-callback'
import { domainMethods } from './domain-methods'
import { domains } from './domains'
import { splitDomainAddress } from './split-domain-address'

// An address such as go.example.com or example.com/go, and how it connects. The method follows what the
// Cloudflare account says about the address until the person picks one; without an answer they choose.
export function ConnectDomainForm({ onConnected }: { onConnected: (id: string) => void }) {
  const methods = domains.useMethods()
  const add = domains.useConnect()
  const [address, setAddress] = useState('')
  const [asked, setAsked] = useState('')
  const { schedule: ask } = useDebouncedCallback(setAsked, 400)
  const [chosen, setChosen] = useState<(typeof methods)[number] | null>(null)
  const detection = domains.useDetectMethod(asked)
  const detected = detection.data
  const suggested = methods.find((method) => method === detected?.method)
  const method = chosen ?? suggested ?? methods[0] ?? 'cname'
  const options = methods.map((value) => ({ value, label: domainMethods[value].label }))
  // While a check runs, the method's description stays put so the line does not flash.
  const answer = detection.isFetching ? undefined : detection.isError ? 'unavailable' : detected?.zone
  const note =
    answer === 'unavailable'
      ? 'Could not check the Cloudflare account. Choose how to connect.'
      : answer === 'found'
        ? `Detected: ${detected?.domain} is in this Cloudflare account.`
        : answer === 'missing'
          ? `Detected: ${detected?.domain} is not in this Cloudflare account.${detected?.method ? '' : ` Connect a subdomain such as go.${detected?.domain} instead.`}`
          : domainMethods[method].description
  return (
    <>
      <DialogHeader>
        <DialogTitle>Connect domain</DialogTitle>
        <DialogDescription>Short links are served from this domain once it is verified.</DialogDescription>
      </DialogHeader>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const { hostname, basePath } = splitDomainAddress(address)
          // The error stays on the mutation and shows in the dialog.
          add.mutate(
            { hostname, basePath, provider: domainMethods[method].provider },
            { onSuccess: onConnected },
          )
        }}
      >
        <FieldGroup>
          <Field>
            <FieldLabel>Domain</FieldLabel>
            <Input
              name="address"
              placeholder={method === 'route' ? 'example.com/go' : 'go.example.com'}
              required
              autoFocus
              autoComplete="off"
              spellCheck={false}
              value={address}
              onValueChange={(value) => {
                setAddress(value)
                ask(value.trim())
              }}
            />
            <FieldDescription>
              {method === 'route'
                ? 'Include the path, such as example.com/go. Links will look like example.com/go/launch.'
                : method === 'cname'
                  ? 'Use a subdomain you control.'
                  : 'Its zone must be in the Cloudflare account this instance uses.'}
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Connect as</FieldLabel>
            <Select
              items={options}
              value={method}
              disabled={methods.length < 2}
              onValueChange={(next) => {
                const picked = methods.find((item) => item === next)
                if (picked) setChosen(picked)
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {methods.map((value) => (
                  <SelectItem key={value} value={value} description={domainMethods[value].description}>
                    {domainMethods[value].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription>
              {detection.isFetching && <Spinner />}
              {note}
            </FieldDescription>
          </Field>
          {add.error && (
            <Alert>
              <AlertDescription>{errorMessage(add.error)}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <DialogClose render={<Button />}>Cancel</DialogClose>
            <Button
              type="submit"
              variant="primary"
              disabled={add.isPending}
              aria-busy={add.isPending || undefined}
            >
              {add.isPending ? (
                <Spinner>
                  <AddIcon />
                </Spinner>
              ) : (
                <AddIcon />
              )}
              Connect
            </Button>
          </DialogFooter>
        </FieldGroup>
      </form>
    </>
  )
}
