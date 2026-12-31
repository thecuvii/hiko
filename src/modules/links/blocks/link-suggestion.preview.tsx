import * as stylex from '@stylexjs/stylex'
import { AiSparkIcon } from '@/components/icons/ai-spark-icon'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'
import { FieldGroup } from '@/components/ui/field-group'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { LinkComposerLabel } from './link-composer-label'
import { LinkFieldSource } from './link-field-source'
import { LinkFieldSuggestions } from './link-field-suggestions'
import { LinkSuggestion } from './link-suggestion'

// Suggestions under the fields they fill, a field while a draft is drafted, and one marked suggested after
// a suggestion was taken.
export default function LinkSuggestionPreview() {
  return (
    <Card xstyle={styles.form}>
      <FieldGroup>
        <Field>
          <LinkComposerLabel>
            <FieldLabel>Tags</FieldLabel>
            <Spinner label="Drafting suggestions" />
          </LinkComposerLabel>
          <Input placeholder="marketing, launch" />
        </Field>
        <Field>
          <FieldLabel>Tags</FieldLabel>
          <Input placeholder="marketing, launch" />
          <LinkFieldSuggestions label="Tags">
            {['launch', 'q4'].map((tag) => (
              <LinkSuggestion key={tag} aria-label={`Add suggested tag ${tag}`}>
                {tag}
              </LinkSuggestion>
            ))}
          </LinkFieldSuggestions>
        </Field>
        <Field>
          <LinkComposerLabel>
            <FieldLabel>Tags</FieldLabel>
            <LinkFieldSource icon={<AiSparkIcon />}>suggested</LinkFieldSource>
          </LinkComposerLabel>
          <Input defaultValue="launch" />
        </Field>
      </FieldGroup>
    </Card>
  )
}

// The width of the composer's form column.
const styles = stylex.create({
  form: { width: 480 },
})
