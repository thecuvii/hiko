import { EditedIcon } from '@/components/icons/edited-icon'
import { FetchedIcon } from '@/components/icons/fetched-icon'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { FieldGroup } from '@/components/ui/field-group'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Text } from '@/components/ui/text'
import { LinkComposerAside } from './link-composer-aside'
import { LinkComposerColumns } from './link-composer-columns'
import { LinkComposerDestination } from './link-composer-destination'
import { LinkComposerHeading } from './link-composer-heading'
import { LinkComposerLabel } from './link-composer-label'
import { LinkFieldSource } from './link-field-source'

// The composer's two columns while the pasted destination's page is read: field sources beside the social
// card.
export default function LinkComposerPreview() {
  return (
    <Card>
      <LinkComposerColumns>
        <FieldGroup>
          <Field>
            <FieldLabel>Destination</FieldLabel>
            <LinkComposerDestination status={<Spinner label="Reading the destination page" />}>
              <Input type="url" defaultValue="https://www.example.com/pricing" />
            </LinkComposerDestination>
          </Field>
          <Field>
            <LinkComposerLabel>
              <FieldLabel>Title</FieldLabel>
              <LinkFieldSource icon={<FetchedIcon />}>fetched</LinkFieldSource>
            </LinkComposerLabel>
            <Input defaultValue="Pricing – Example" />
          </Field>
          <Field>
            <LinkComposerLabel>
              <FieldLabel>Tags</FieldLabel>
              <LinkFieldSource icon={<EditedIcon />}>edited</LinkFieldSource>
            </LinkComposerLabel>
            <Input defaultValue="pricing" />
          </Field>
        </FieldGroup>
        <LinkComposerAside aria-label="Social card">
          <LinkComposerHeading>Social card</LinkComposerHeading>
          <Text size="sm">Bots get this card, people are redirected.</Text>
        </LinkComposerAside>
      </LinkComposerColumns>
    </Card>
  )
}
