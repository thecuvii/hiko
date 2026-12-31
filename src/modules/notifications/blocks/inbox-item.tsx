import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { ListItemContent } from '@/components/ui/list-item-content'
import { focusRing } from '@/styles/focus-ring'
import { content, menu, radius, space } from '@/styles/tokens.stylex'

// One thing to look at: a short tag in its tone that says what kind of trouble it is ("404", "3d", "DNS"), then
// an InboxTitle and ListItemDescription as children. Render it as the link to the page that fixes it; the whole
// row is the target. The title and description say what is wrong, so the tone is never the only cue.
export function InboxItem({
  tag,
  tone,
  render,
  children,
  ...props
}: useRender.ComponentProps<'a'> & { tag: ReactNode; tone?: 'error' | 'warning' }) {
  const row = useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        children: (
          <>
            <span aria-hidden="true" {...stylex.props(styles.tag)}>
              <Badge variant="code" tone={tone ?? 'neutral'}>
                {tag}
              </Badge>
            </span>
            <ListItemContent xstyle={styles.content}>{children}</ListItemContent>
          </>
        ),
        ...stylex.props(styles.row, focusRing.inside),
      },
      props,
    ),
  })
  return <li>{row}</li>
}

const styles = stylex.create({
  row: {
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    alignItems: 'start',
    columnGap: space.md,
    paddingBlock: space.sm,
    paddingInline: 8,
    borderRadius: radius.md,
    color: content.primary,
    textDecoration: 'none',
    backgroundColor: { default: 'transparent', ':is(a:hover)': menu.highlight },
    transitionProperty: 'background-color',
    transitionDuration: '120ms',
  },
  // A column as wide as the widest tag, so titles line up whatever the tag says.
  tag: { display: 'flex', justifyContent: 'center', width: 42, marginTop: 1 },
  // Balances wrapped descriptions, so a phrase such as "checked 10 hours ago" never leaves its last word alone.
  content: { textWrap: 'balance' },
})
