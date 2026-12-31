import * as stylex from '@stylexjs/stylex'
import { useState, type ReactNode } from 'react'
import { Popover } from '@/components/ui/popover'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { LinkUtmTemplateSelect } from '@/modules/links/link-utm-template-select'
import { utmEntries } from '@/modules/links/utm-entries'
import { utmFieldBindings } from '@/modules/links/utm-field-bindings'
import { matchUtmTemplates } from '@/modules/utm-templates/match-utm-templates'
import { content, space, text } from '@/styles/tokens.stylex'
import { DestinationUtmChip } from './destination-utm-chip'
import { LinkUtmParameterList } from './link-utm-parameter-list'
import { LinkUtmPopoverContent } from './link-utm-popover-content'
import { LinkUtmPopoverForm } from './link-utm-popover-form'
import { sampleUtmTemplates } from './sample-utm-templates'

// The organization's template options as the select receives them.
const templateOptions = { items: sampleUtmTemplates, isPending: false, error: null }
const page = 'https://fieldnotes.example/journal/october'

const templateNames = (entries: readonly { name: string; value: string }[]) =>
  matchUtmTemplates(entries, sampleUtmTemplates).map(({ name }) => name)

// The popovers a list row's UTM chip opens: the form editors get, and the parameter list everyone else reads,
// on fictional templates and local state.
export default function LinkUtmPopoverFormPreview() {
  return (
    <div {...stylex.props(styles.examples)}>
      <Example
        title="Editing"
        hint="Editors get the template select and the fields at once; Save writes the values back to this example"
      >
        <EditingPopover />
      </Example>
      <Example
        title="Reading"
        hint="Without permission, or once the link is archived, the values are read only"
      >
        <ReadingPopover />
      </Example>
    </div>
  )
}

function EditingPopover() {
  const [destination, setDestination] = useState(
    `${page}?utm_source=newsletter&utm_medium=email&utm_campaign=autumn-notes`,
  )
  // The values being edited, from opening until Save or dismissal.
  const [draft, setDraft] = useState<string | null>(null)
  const current = draft ?? destination
  const entries = utmEntries(destination)
  return (
    <Popover open={draft !== null} onOpenChange={(open) => setDraft(open ? destination : null)}>
      <PopoverTrigger render={<DestinationUtmChip entries={entries} templates={templateNames(entries)} />} />
      <LinkUtmPopoverContent align="start" aria-label="UTM parameters">
        <LinkUtmPopoverForm
          template={
            <LinkUtmTemplateSelect
              destination={current}
              onDestinationChange={setDraft}
              templates={templateOptions}
            />
          }
          fields={utmFieldBindings(current, setDraft).fields}
          submitDisabled={current === destination}
          onSubmit={() => {
            setDestination(current)
            setDraft(null)
          }}
          onCancel={() => setDraft(null)}
        />
      </LinkUtmPopoverContent>
    </Popover>
  )
}

function ReadingPopover() {
  const entries = utmEntries(`${page}?utm_source=newsletter&utm_medium=email`)
  const templates = templateNames(entries)
  return (
    <Popover>
      <PopoverTrigger render={<DestinationUtmChip entries={entries} templates={templates} />} />
      <LinkUtmPopoverContent align="start" aria-label="UTM parameters">
        <LinkUtmParameterList templates={templates} entries={entries} />
      </LinkUtmPopoverContent>
    </Popover>
  )
}

function Example({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section {...stylex.props(styles.example)}>
      <h3 {...stylex.props(styles.title)}>{title}</h3>
      {children}
      <p {...stylex.props(styles.hint)}>{hint}</p>
    </section>
  )
}

const styles = stylex.create({
  examples: { display: 'flex', flexDirection: 'column', gap: space.lg, minWidth: 0 },
  example: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: space.sm, minWidth: 0 },
  title: { margin: 0, fontSize: text.md, fontWeight: 500, color: content.primary },
  hint: { margin: 0, fontSize: text.sm, lineHeight: 1.5, color: content.secondary },
})
