import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A link to the rest of a Home list, such as "3 more", right below its last row.
export function HomeCardFooter(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.footer)} />
}

const styles = stylex.create({
  footer: { display: 'flex', alignItems: 'center', gap: space.sm },
})
