import { useId } from 'react'
import { Field } from '@/components/ui/field'
import { FieldLabel } from '@/components/ui/field-label'
import { FieldDescription } from '@/components/ui/field-description'
import { Fieldset } from '@/components/ui/fieldset'
import { FieldsetLegend } from '@/components/ui/fieldset-legend'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectTrigger } from '@/components/ui/select-trigger'
import { SelectValue } from '@/components/ui/select-value'
import { Text } from '@/components/ui/text'
import { LinkUtmFields } from '@/modules/links/blocks/link-utm-fields'
import type { BulkDestinationDraft } from './bulk-destination-draft'

const modes = [
  { value: 'keep', label: 'Keep each destination' },
  { value: 'set', label: 'Set one destination URL' },
  { value: 'replace-host', label: 'Replace a hostname' },
] as const

export function BulkDestinationFields({
  draft,
  onChange,
}: {
  draft: BulkDestinationDraft
  onChange: (draft: BulkDestinationDraft) => void
}) {
  const id = useId()
  return (
    <Fieldset>
      <FieldsetLegend>Default destination</FieldsetLegend>
      <Field>
        <Select
          items={modes}
          value={draft.mode}
          onValueChange={(mode) => {
            if (mode) onChange({ ...draft, mode })
          }}
        >
          <SelectTrigger aria-label="Destination action">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {modes.map((mode) => (
              <SelectItem key={mode.value} value={mode.value}>
                {mode.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      {draft.mode === 'set' && (
        <Field>
          <FieldLabel htmlFor={`${id}-url`}>Destination URL</FieldLabel>
          <Input
            id={`${id}-url`}
            type="url"
            value={draft.destination}
            spellCheck={false}
            placeholder="https://example.com/launch"
            onValueChange={(destination) => onChange({ ...draft, destination })}
          />
          <FieldDescription>
            Replaces the entire default URL, including its query and fragment. UTM edits below then apply to
            this URL
          </FieldDescription>
        </Field>
      )}
      {draft.mode === 'replace-host' && (
        <>
          <LinkUtmFields>
            <Field>
              <FieldLabel htmlFor={`${id}-from`}>Current hostname</FieldLabel>
              <Input
                id={`${id}-from`}
                value={draft.fromHost}
                spellCheck={false}
                placeholder="old.example.com"
                onValueChange={(fromHost) => onChange({ ...draft, fromHost })}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${id}-to`}>New hostname</FieldLabel>
              <Input
                id={`${id}-to`}
                value={draft.toHost}
                spellCheck={false}
                placeholder="new.example.com"
                onValueChange={(toHost) => onChange({ ...draft, toHost })}
              />
            </Field>
          </LinkUtmFields>
          <Text size="sm">
            Replaces exact hostname matches only, preserving each path, query, fragment, scheme and port.
            Enter hostnames without a scheme or path. UTM edits apply to every selected link
          </Text>
        </>
      )}
    </Fieldset>
  )
}
