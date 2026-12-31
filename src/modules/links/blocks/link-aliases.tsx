import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { PopoverDescription } from '@/components/ui/popover-description'
import { PopoverTitle } from '@/components/ui/popover-title'
import { space } from '@/styles/tokens.stylex'

// A link's earlier addresses in a popover: its title and description, which name and describe the popup, over
// ListItems, one per address.
export function LinkAliases({
  title,
  description,
  notice,
  children,
  ...props
}: ComponentProps<'div'> & { title: ReactNode; description: ReactNode; notice?: ReactNode }) {
  return (
    <div {...props} {...stylex.props(styles.aliases)}>
      <div {...stylex.props(styles.header)}>
        <PopoverTitle>{title}</PopoverTitle>
        <PopoverDescription>{description}</PopoverDescription>
      </div>
      {notice}
      <ul {...stylex.props(styles.list)}>{children}</ul>
    </div>
  )
}

// The header lines up with the ListItems' text below it.
const styles = stylex.create({
  aliases: { display: 'flex', flexDirection: 'column', minWidth: 280 },
  header: { display: 'flex', flexDirection: 'column', gap: 2, paddingInline: space.lg, paddingTop: space.sm },
  list: { margin: 0, padding: 0, listStyle: 'none' },
})
