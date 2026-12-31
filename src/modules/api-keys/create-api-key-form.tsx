import { useState } from 'react'
import { addDays } from 'date-fns'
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
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { lifetimeOptions } from '@/components/ui/lifetime-options'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { apiKeys } from './api-keys'
import { Checkbox } from '@/components/ui/checkbox'
import { FieldDescription } from '@/components/ui/field-description'
import { Fieldset } from '@/components/ui/fieldset'
import { FieldItem } from '@/components/ui/field-item'
import { FieldsetLegend } from '@/components/ui/fieldset-legend'
import { Label } from '@/components/ui/label'
import { keyAccess } from './key-access'
import { keyExtraScopes } from './key-extra-scopes'
import { ApiKeySecretReveal } from './api-key-secret-reveal'
import { FieldGroup } from '@/components/ui/field-group'

const accessOptions = (['read', 'write'] as const).map((value) => ({ value, ...keyAccess[value] }))
type ExtraScope = keyof typeof keyExtraScopes
const extraScopes: ExtraScope[] = ['domains:read', 'analytics:read']
const lifetimes = lifetimeOptions([30, 90, 365, 0])

// The create key dialog's content: the key's name, access and lifetime, then its secret, shown only once.
// It mounts with the dialog content, so every opening starts fresh.
export function CreateApiKeyForm({ onDone }: { onDone: () => void }) {
  const create = apiKeys.useCreate()
  const [name, setName] = useState('')
  const [access, setAccess] = useState<'read' | 'write'>('read')
  const [extras, setExtras] = useState<ExtraScope[]>([])
  const [days, setDays] = useState(90)
  const token = create.data
  if (token)
    return (
      <>
        <DialogHeader>
          <DialogTitle>Copy your key</DialogTitle>
          <DialogDescription>This key is only shown once. Store it somewhere safe.</DialogDescription>
        </DialogHeader>
        <ApiKeySecretReveal token={token} onDone={onDone} />
      </>
    )
  return (
    <>
      <DialogHeader>
        <DialogTitle>Create key</DialogTitle>
        <DialogDescription>Keys act for this organization with the access you choose.</DialogDescription>
      </DialogHeader>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          create.mutate({
            name,
            scopes: [access === 'write' ? 'links:write' : 'links:read', ...extras],
            expiresAt: days ? addDays(Date.now(), days).getTime() : undefined,
          })
        }}
      >
        <FieldGroup>
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input required autoFocus placeholder="Deploy script" value={name} onValueChange={setName} />
          </Field>
          <Field>
            <FieldLabel nativeLabel={false}>Access</FieldLabel>
            <Select
              items={accessOptions}
              value={access}
              onValueChange={(next) => {
                const option = accessOptions.find((item) => item.value === next)
                if (option) setAccess(option.value)
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {accessOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value} description={option.description}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <Fieldset>
              <FieldsetLegend>Also allow</FieldsetLegend>
              {extraScopes.map((scope) => (
                <FieldItem key={scope} render={<Label />}>
                  <Checkbox
                    checked={extras.includes(scope)}
                    onCheckedChange={(checked) =>
                      setExtras((current) =>
                        checked ? [...current, scope] : current.filter((item) => item !== scope),
                      )
                    }
                  />
                  {keyExtraScopes[scope].label}
                </FieldItem>
              ))}
            </Fieldset>
            <FieldDescription>
              Read-only. Domains list their status; analytics add click reports and counts.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel nativeLabel={false}>Expires after</FieldLabel>
            <Select
              items={lifetimes}
              value={days}
              onValueChange={(next) => {
                const option = lifetimes.find((item) => item.value === next)
                if (option) setDays(option.value)
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {lifetimes.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          {create.error && (
            <Alert>
              <AlertDescription>{errorMessage(create.error)}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <DialogClose render={<Button />}>Cancel</DialogClose>
            <Button type="submit" variant="primary" disabled={create.isPending}>
              Create key
            </Button>
          </DialogFooter>
        </FieldGroup>
      </form>
    </>
  )
}
