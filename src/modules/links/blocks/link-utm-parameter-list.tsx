import * as stylex from '@stylexjs/stylex'
import { utmRows } from '@/modules/utm-templates/utm-rows'
import { content, text } from '@/styles/tokens.stylex'
import { linkUtmPopover } from './link-utm-popover.stylex'

// The UTM parameters of a link as read-only rows laid out like LinkUtmPopoverForm; `templates` names the saved
// templates their values match.
export function LinkUtmParameterList({
  templates = [],
  entries,
}: {
  templates?: readonly string[]
  entries: readonly { name: string; value: string }[]
}) {
  return (
    <dl {...stylex.props(linkUtmPopover.body)}>
      {templates.length > 0 && (
        <div {...stylex.props(linkUtmPopover.row, styles.row)}>
          <dt {...stylex.props(linkUtmPopover.label)}>Template</dt>
          <dd {...stylex.props(styles.value)}>{templates.join(', ')}</dd>
        </div>
      )}
      {utmRows(entries).map((row, index) => (
        <div key={index} {...stylex.props(linkUtmPopover.row, styles.row)}>
          <dt {...stylex.props(linkUtmPopover.label)}>{row.label}</dt>
          <dd {...stylex.props(styles.value, row.value === '' && styles.empty)}>
            {row.value === '' ? 'Empty' : row.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

const styles = stylex.create({
  row: { alignItems: 'baseline' },
  value: {
    margin: 0,
    minWidth: 0,
    fontSize: text.sm,
    color: content.primary,
    overflowWrap: 'anywhere',
    whiteSpace: 'pre-wrap',
  },
  empty: { color: content.tertiary },
})
