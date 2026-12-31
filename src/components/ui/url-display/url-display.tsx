import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { border, content, radius } from '@/styles/tokens.stylex'
import { parseUrlDisplay } from './parse-url-display'
import type { UrlQueryGroup, UrlQueryRule } from './url-display.types'

// An http(s) URL on one line: its address, cut at the end, then a chip for each group of query parameters the
// caller's rules fold away. Folding is presentation only; the source URL stays intact for navigation and
// copying. Any other value shows as written.
export function UrlDisplay({
  value,
  queryRules,
  renderQueryGroup,
  link = false,
}: {
  value: string
  queryRules: readonly UrlQueryRule[]
  renderQueryGroup: (group: UrlQueryGroup) => ReactNode
  // The address opens the URL in a new tab; only when the value parsed as an http(s) URL.
  link?: boolean
}) {
  const parts = parseUrlDisplay(value, queryRules)
  const address = parts?.address ?? value

  return (
    <span {...stylex.props(styles.root)}>
      {link && parts ? (
        <a
          href={value}
          target="_blank"
          rel="noreferrer noopener"
          title={value}
          {...stylex.props(styles.address, styles.link, focusRing.outside)}
        >
          {address}
        </a>
      ) : (
        <span title={value} {...stylex.props(styles.address)}>
          {address}
        </span>
      )}
      {parts?.groups.map((group) => (
        <span key={group.id} {...stylex.props(styles.slot)}>
          {renderQueryGroup(group)}
        </span>
      ))}
    </span>
  )
}

const styles = stylex.create({
  root: { display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0, maxWidth: '100%' },
  // The address and the chips share the line equally, each up to its natural width. A part that needs less than
  // its share keeps its width and hands the rest on, so a narrow row still shows some of each.
  address: {
    flex: '1 1 0',
    minWidth: 0,
    maxWidth: 'max-content',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  // Underlined on hover as a short link is, so both read as places to go.
  link: {
    color: { default: 'inherit', ':hover': content.primary },
    textDecoration: { default: 'none', ':hover': 'underline' },
    textUnderlineOffset: 3,
    textDecorationColor: border.default,
    borderRadius: radius.xs,
  },
  // No percentage cap: the root shrinks to fit, so one would cut a chip that has room.
  slot: { display: 'inline-flex', flex: '1 1 0', minWidth: 0, maxWidth: 'max-content' },
})
