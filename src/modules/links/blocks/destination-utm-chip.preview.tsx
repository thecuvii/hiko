import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'
import { SampleDestinationUrl } from './sample-destination-url'
import { sampleUtmTemplates } from './sample-utm-templates'

// A third template with the same values as Spring newsletter, so one destination matches two.
const templates = [
  ...sampleUtmTemplates,
  {
    id: 'template-partner-digest',
    name: 'Partner digest',
    source: 'newsletter',
    medium: 'email',
    campaign: '',
    content: '',
    term: '',
  },
]
const page = 'https://fieldnotes.example/journal/october'
const chips = [
  {
    title: 'A saved template',
    hint: 'The values match Newsletter exactly',
    value: `${page}?utm_source=newsletter`,
    templates,
  },
  {
    title: 'Several saved templates',
    hint: 'Templates can share values; the first name leads and the rest are counted',
    value: `${page}?page=2&utm_source=newsletter&utm_medium=email#notes`,
    templates,
  },
  {
    title: 'Values only',
    hint: 'No template has these values, so the chip shows them in field order',
    value: `${page}?utm_campaign=autumn-notes&utm_source=podcast&utm_medium=audio`,
    templates,
  },
  {
    title: 'A repeated or extra parameter',
    hint: 'A repeated name or a parameter beyond the five never matches a template',
    value: `${page}?utm_source=newsletter&utm_medium=email&utm_source=newsletter&utm_id=autumn-7`,
    templates,
  },
  {
    title: 'No templates',
    hint: 'Without saved templates, or while they load or fail, the values show',
    value: `${page}?utm_source=newsletter&utm_medium=email`,
    templates: [],
  },
]

// A destination's UTM chip in each of its states, on fictional templates.
export default function DestinationUtmChipPreview() {
  return (
    <div {...stylex.props(styles.examples)}>
      <p {...stylex.props(styles.hint)}>
        A template icon names the saved templates the values match; a tag icon shows the values themselves
      </p>
      {chips.map((example) => (
        <Example key={example.title} title={example.title} hint={example.hint}>
          <SampleDestinationUrl value={example.value} templates={example.templates} />
        </Example>
      ))}
    </div>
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
