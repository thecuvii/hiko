import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The card's actions, aligned to the end.
export function CardFooter(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.footer)} />
}

const styles = stylex.create({
  footer: { display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: space.sm },
})
