import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { focusRing } from '@/styles/focus-ring'
import { border, content } from '@/styles/tokens.stylex'

// The row's short link: its domain, then its path as children. The domain is muted and a narrow column cuts it
// first, so the short code that tells rows apart leads. Render it as the router's link to the link's page.
export function LinksTableShortLink({
  render,
  domain,
  children,
  ...props
}: useRender.ComponentProps<'a'> & { domain: ReactNode }) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        ...stylex.props(styles.link, focusRing.outside),
        children: (
          <>
            <span {...stylex.props(styles.part, styles.domain)}>{domain}</span>
            <span {...stylex.props(styles.part)}>{children}</span>
          </>
        ),
      },
      props,
    ),
  })
}

const styles = stylex.create({
  link: {
    display: 'flex',
    minWidth: 0,
    // Resets a button rendering, such as a short link that is not created yet.
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    fontFamily: 'inherit',
    fontSize: 'inherit',
    cursor: 'pointer',
    fontWeight: 500,
    color: content.primary,
    textDecoration: { default: 'none', ':hover': 'underline' },
    textUnderlineOffset: 3,
    textDecorationColor: border.default,
  },
  part: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  // Gives way long before the path does, down to a few characters.
  domain: { flexShrink: 1000, minWidth: '5ch', color: content.secondary },
})
