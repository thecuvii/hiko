import * as stylex from '@stylexjs/stylex'
import type { DraftChange } from '@/modules/links/draft-changes'
import { border, content, text } from '@/styles/tokens.stylex'
import { visuallyHidden } from '@/styles/visually-hidden'

export function LinkRouteWorkspaceReviewList({
  changes,
  impacts = [],
}: {
  changes: readonly DraftChange[]
  impacts?: readonly (string | null | undefined)[]
}) {
  return (
    <ul {...stylex.props(styles.list)}>
      {changes.map((change, index) => (
        <li key={change.key} {...stylex.props(styles.change)}>
          <span {...stylex.props(styles.field)}>{change.field}</span>
          <div {...stylex.props(styles.values)}>
            <span {...stylex.props(styles.before)}>{change.before}</span>
            <span aria-hidden="true" {...stylex.props(styles.arrow)}>
              →
            </span>
            <span {...stylex.props(visuallyHidden.root)}>changes to</span>
            <span {...stylex.props(styles.after)}>{change.after}</span>
          </div>
          {impacts[index] && <span {...stylex.props(styles.impact)}>{impacts[index]}</span>}
        </li>
      ))}
    </ul>
  )
}

const styles = stylex.create({
  list: { display: 'flex', flexDirection: 'column', margin: 0, padding: 0, listStyle: 'none', minWidth: 0 },
  change: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    paddingBlock: 10,
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: border.subtle,
    minWidth: 0,
    fontSize: text.sm,
    lineHeight: '18px',
  },
  field: { color: content.primary, fontWeight: 500 },
  values: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', gap: 8, minWidth: 0 },
  before: { color: content.secondary, overflowWrap: 'anywhere', minWidth: 0 },
  arrow: { color: content.tertiary },
  after: { color: content.primary, overflowWrap: 'anywhere', minWidth: 0 },
  impact: { color: content.secondary, overflowWrap: 'anywhere' },
})
