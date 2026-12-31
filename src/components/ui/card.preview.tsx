import * as stylex from '@stylexjs/stylex'
import { CountryIcon } from '@/components/icons/country-icon'
import { Button } from './button'
import { Card } from './card'
import { CardFooter } from './card-footer'
import { CardTitle } from './card-title'
import { Field } from './field'
import { FieldDescription } from './field-description'
import { FieldLabel } from './field-label'
import { Input } from './input'
import { Text } from './text'

export default function CardPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      <Card render={<form onSubmit={(event) => event.preventDefault()} />}>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input defaultValue="Alex Kim" />
        </Field>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input defaultValue="alex@example.com" readOnly />
          <FieldDescription>You sign in with codes sent to this address.</FieldDescription>
        </Field>
        <CardFooter>
          <Button type="submit" variant="primary">
            Save
          </Button>
        </CardFooter>
      </Card>
      <Card>
        <CardTitle icon={<CountryIcon />}>Countries</CardTitle>
        <Text size="sm">No clicks in this period.</Text>
      </Card>
    </div>
  )
}

// Cards sit in the settings column.
const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 720 },
})
