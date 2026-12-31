import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { ChevronRightIcon } from '@/components/icons/chevron-right-icon'
import { focusRing } from '@/styles/focus-ring'
import { content, text } from '@/styles/tokens.stylex'

// Leads from a block to the full list it shows part of, such as "All links" in SectionActions. Quieter than
// the title, with a chevron, and its ink ends on the block's edge; render it as the router's link.
export function MoreLink({ render, children, ...props }: useRender.ComponentProps<'a'>) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        ...stylex.props(styles.link, focusRing.outside),
        children: (
          <>
            {children}
            <ChevronRightIcon xstyle={styles.chevron} />
          </>
        ),
      },
      props,
    ),
  })
}

const styles = stylex.create({
  link: {
    display: 'inline-flex',
    alignItems: 'center',
    minHeight: 24,
    fontSize: text.sm,
    fontWeight: 500,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    color: { default: content.secondary, ':hover': content.primary },
    borderRadius: 4,
    transitionProperty: 'color',
    transitionDuration: '120ms',
    transitionTimingFunction: 'ease-out',
  },
  // Drawn at the text's size; the frame leaves 5px after the stroke, which the margin takes back.
  chevron: { width: 14, height: 14, marginInlineEnd: -5 },
})
