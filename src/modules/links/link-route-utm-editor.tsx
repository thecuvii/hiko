import { useContext, useId } from 'react'
import { TagIcon } from '@/components/icons/tag-icon'
import { UtmTemplateIcon } from '@/components/icons/utm-template-icon'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { errorMessage } from '@/components/ui/error-message'
import { Input } from '@/components/ui/input'
import { utmTemplates } from '@/modules/utm-templates/utm-templates'
import { RouteInspectorField } from '@/modules/links/blocks/route-inspector-field'
import { RouteInspectorSection } from '@/modules/links/blocks/route-inspector-section'
import type { LinkRouteEditorServices } from './link-route-editor-services'
import { linkRouteEditorServicesContext } from './link-route-editor-services-context'
import { LinkUtmTemplateSelect } from './link-utm-template-select'
import { utmFieldBindings } from './utm-field-bindings'

type Props = {
  destination: string
  onDestinationChange: (destination: string) => void
}

// Route properties retain the default destination's existing UTM operations and organization templates.
export function LinkRouteUtmEditor(props: Props) {
  const services = useContext(linkRouteEditorServicesContext)
  return services ? (
    <UtmProperties {...props} templates={services.templates} />
  ) : (
    <ConnectedUtmEditor {...props} />
  )
}

function ConnectedUtmEditor(props: Props) {
  const templates = utmTemplates.useOptions()
  return <UtmProperties {...props} templates={templates} />
}

function UtmProperties({
  destination,
  onDestinationChange,
  templates,
}: Props & { templates: LinkRouteEditorServices['templates'] }) {
  const id = useId()
  const { enabled, fields } = utmFieldBindings(destination, onDestinationChange)
  return (
    <RouteInspectorSection
      title="Campaign parameters"
      description="Only the default destination changes. Blank values remove parameters; visitor query parameters override matching destination parameters."
    >
      {!enabled && (
        <Alert>
          <AlertDescription>
            Enter a valid http:// or https:// destination URL without credentials to edit UTM parameters.
          </AlertDescription>
        </Alert>
      )}
      {templates.error && (
        <Alert>
          <AlertDescription>{errorMessage(templates.error)}</AlertDescription>
        </Alert>
      )}
      <RouteInspectorField
        label="UTM template"
        labelId={`${id}-template-label`}
        nativeLabel={false}
        icon={<UtmTemplateIcon />}
        description="Choosing a template sets all five values. Blank template values remove parameters."
      >
        <LinkUtmTemplateSelect
          aria-labelledby={`${id}-template-label`}
          destination={destination}
          onDestinationChange={onDestinationChange}
          templates={templates}
          disabled={!enabled}
        />
      </RouteInspectorField>
      {fields.map(({ name, label, value, onChange }) => (
        <RouteInspectorField key={name} label={label} htmlFor={`${id}-${name}`} icon={<TagIcon />}>
          <Input
            id={`${id}-${name}`}
            name={name}
            disabled={!enabled}
            value={value}
            onValueChange={onChange}
          />
        </RouteInspectorField>
      ))}
    </RouteInspectorSection>
  )
}
