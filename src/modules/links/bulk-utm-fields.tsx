import { useId, useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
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
import { utmFields } from '@/modules/utm-templates/utm-fields'
import { utmTemplates } from '@/modules/utm-templates/utm-templates'
import { LinkUtmFields } from '@/modules/links/blocks/link-utm-fields'
import { LinkUtmTemplate } from '@/modules/links/blocks/link-utm-template'
import type { BulkDestinationDraft, BulkUtmEdit } from './bulk-destination-draft'

const modes = [
  { value: 'keep', label: 'Keep' },
  { value: 'set', label: 'Set' },
  { value: 'clear', label: 'Clear' },
] as const

export function BulkUtmFields({
  value,
  onChange,
}: {
  value: BulkDestinationDraft['utm']
  onChange: (value: BulkDestinationDraft['utm']) => void
}) {
  const id = useId()
  const templates = utmTemplates.useOptions()
  const [templateId, setTemplateId] = useState('')
  const selected = templates.items.find((item) => item.id === templateId)
  const options = [
    { value: '', label: templates.isPending ? 'Loading templates…' : 'Choose a template' },
    ...templates.items.map((item) => ({ value: item.id, label: item.name })),
  ]
  return (
    <Fieldset>
      <FieldsetLegend>UTM parameters</FieldsetLegend>
      <Text size="sm">
        Keep preserves that parameter exactly. Set trims whitespace; a blank value clears it. Clear removes
        all occurrences
      </Text>
      {templates.error && (
        <Alert>
          <AlertDescription>{errorMessage(templates.error)}</AlertDescription>
        </Alert>
      )}
      <Field>
        <FieldLabel nativeLabel={false}>Organization template</FieldLabel>
        <LinkUtmTemplate>
          <Select
            items={options}
            value={templateId}
            disabled={templates.isPending || !templates.items.length}
            onValueChange={(next) => setTemplateId(next ?? '')}
          >
            <SelectTrigger aria-label="UTM template">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            disabled={!selected}
            onClick={() => {
              if (!selected) return
              const edit = (name: keyof typeof value): BulkUtmEdit => ({
                mode: selected[name] ? 'set' : 'clear',
                value: selected[name],
              })
              onChange({
                source: edit('source'),
                medium: edit('medium'),
                campaign: edit('campaign'),
                content: edit('content'),
                term: edit('term'),
              })
            }}
          >
            Apply template
          </Button>
        </LinkUtmTemplate>
        <FieldDescription>
          {!templates.isPending && !templates.error && !templates.items.length
            ? 'No templates in this organization. You can still edit each field below'
            : 'Apply fills all five fields once; blank template values select Clear. Links change only after review and save'}
        </FieldDescription>
      </Field>
      <LinkUtmFields>
        {utmFields.map(({ name, label }) => (
          <Fieldset key={name}>
            <Field>
              <FieldLabel nativeLabel={false}>{label}</FieldLabel>
              <Select
                items={modes}
                value={value[name].mode}
                onValueChange={(mode) => {
                  if (mode) onChange({ ...value, [name]: { ...value[name], mode } })
                }}
              >
                <SelectTrigger aria-label={`${label} action`}>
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
            {value[name].mode === 'set' && (
              <Field>
                <FieldLabel htmlFor={`${id}-${name}`}>{label} value</FieldLabel>
                <Input
                  id={`${id}-${name}`}
                  value={value[name].value}
                  onValueChange={(next) => onChange({ ...value, [name]: { ...value[name], value: next } })}
                />
              </Field>
            )}
          </Fieldset>
        ))}
      </LinkUtmFields>
    </Fieldset>
  )
}
