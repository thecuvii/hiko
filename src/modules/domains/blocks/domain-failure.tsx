import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { ErrorIcon } from '@/components/icons/error-icon'
import { background, content, radius, space, state, text } from '@/styles/tokens.stylex'
import { domainGrid } from './domain-grid'

// What broke on a path, right under its DomainPathRow and aligned with its path: an error mark beside a
// DomainFailureSummary, the cause, then DomainFailureFix. As a `branch` it carries its path's line on to the
// next path, never past the last one.
export function DomainFailure({
  branch = false,
  children,
  ...props
}: ComponentProps<'li'> & { branch?: boolean }) {
  return (
    <li
      {...props}
      {...stylex.props(domainGrid.columns, styles.item, branch && domainGrid.branch, branch && styles.branch)}
    >
      <div {...stylex.props(styles.failure)}>
        <span aria-hidden="true" {...stylex.props(styles.icon)}>
          <ErrorIcon />
        </span>
        <div {...stylex.props(styles.body)}>{children}</div>
      </div>
    </li>
  )
}

const styles = stylex.create({
  item: { paddingBlockEnd: space.xs },
  branch: { backgroundSize: { default: '1px 100%', ':last-child': '0 0' } },
  // Starts where the path's text does.
  failure: {
    gridColumn: 'main-start / chevron-end',
    display: 'flex',
    gap: space.sm,
    paddingBlock: space.sm,
    paddingInline: space.md,
    borderRadius: radius.sm,
    fontSize: text.sm,
    lineHeight: 1.5,
    color: content.secondary,
    backgroundColor: background.band,
  },
  icon: { display: 'flex', flexShrink: 0, color: state.errorText },
  body: { display: 'flex', flexDirection: 'column', gap: space.xs, minWidth: 0 },
})
