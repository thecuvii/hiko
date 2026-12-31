import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { background, content, radius, space, text } from '@/styles/tokens.stylex'
import { UrlDisplay } from './url-display'
import type { UrlQueryGroup, UrlQueryRule } from './url-display.types'
import { UrlQueryChip } from './url-query-chip'

const rules: readonly UrlQueryRule[] = [
  { id: 'utm', match: (name) => name.startsWith('utm_') },
  { id: 'tracking', match: (name) => ['gclid', 'fbclid'].includes(name) },
]

const article = 'https://fieldnotes.example/journal/october'
const folded = `${article}?page=2&utm_source=newsletter&utm_medium=email&gclid=click-7#notes`
const longAddress =
  'https://fieldnotes.example/journal/a-long-entry-about-the-october-harvest?utm_source=newsletter&utm_medium=email&utm_campaign=autumn-notes&fbclid=click-9'
const shortAddress =
  'https://fieldnotes.example/a?utm_source=newsletter&utm_medium=email&utm_campaign=autumn-notes&utm_content=header&utm_term=harvest'

// A chip naming the group and how many parameters it folded, with the parameters in its title.
function renderGroup(group: UrlQueryGroup) {
  return (
    <UrlQueryChip title={group.entries.map(({ name, value }) => `${name}=${value}`).join('\n')}>
      {`${group.id} · ${group.entries.length}`}
    </UrlQueryChip>
  )
}

// The URL display with generic rules: folded groups, a surface that runs out of room, a linked address and a
// value that is not an http(s) URL.
export default function UrlDisplayPreview() {
  return (
    <div {...stylex.props(styles.examples)}>
      <p {...stylex.props(styles.hint)}>Rules fold query parameters into chips; a chip's title lists them</p>
      <Example title="Plain URL">
        <UrlDisplay value={article} queryRules={rules} renderQueryGroup={renderGroup} />
      </Example>
      <Example title="Folded groups, the rest of the query and a fragment">
        <UrlDisplay value={folded} queryRules={rules} renderQueryGroup={renderGroup} />
      </Example>
      <Example title="Without rules">
        <UrlDisplay value={folded} queryRules={[]} renderQueryGroup={renderGroup} />
      </Example>
      <Example title="Narrow surface, long address">
        <div {...stylex.props(styles.narrow)}>
          <UrlDisplay value={longAddress} queryRules={rules} renderQueryGroup={renderGroup} />
        </div>
      </Example>
      <Example title="Narrow surface, short address">
        <div {...stylex.props(styles.narrow)}>
          <UrlDisplay value={shortAddress} queryRules={rules} renderQueryGroup={renderGroup} />
        </div>
      </Example>
      <Example title="Address as a link">
        <UrlDisplay value={folded} queryRules={rules} renderQueryGroup={renderGroup} link />
      </Example>
      <Example title="Not an http(s) URL, even with link">
        <UrlDisplay
          value="fieldnotes.example/journal?utm_source=newsletter"
          queryRules={rules}
          renderQueryGroup={renderGroup}
          link
        />
      </Example>
    </div>
  )
}

function Example({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section {...stylex.props(styles.example)}>
      <h3 {...stylex.props(styles.title)}>{title}</h3>
      {children}
    </section>
  )
}

const styles = stylex.create({
  examples: { display: 'flex', flexDirection: 'column', gap: space.lg, minWidth: 0 },
  example: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: space.sm, minWidth: 0 },
  title: { margin: 0, fontSize: text.md, fontWeight: 500, color: content.primary },
  hint: { margin: 0, fontSize: text.sm, lineHeight: 1.5, color: content.secondary },
  narrow: {
    width: 280,
    maxWidth: '100%',
    boxSizing: 'border-box',
    padding: space.md,
    borderRadius: radius.sm,
    backgroundColor: background.inset,
    fontSize: text.sm,
    color: content.secondary,
  },
})
