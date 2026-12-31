import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The top of a link's page: a PageHeader with its title and actions, LinkDetailSubtitle lines under it, then
// the LinkNodePanel of a part opened in place.
export function LinkDetailHeader(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.header)} />
}

const styles = stylex.create({
  header: { display: 'flex', flexDirection: 'column', gap: space.sm, minWidth: 0 },
})
