import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The short link controls on one line: LinkShortCodeDomain, LinkShortCodeSeparator, the code input and a suggest button.
export function LinkShortCode(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.shortCode)} />
}

const styles = stylex.create({
  shortCode: { display: 'flex', alignItems: 'center', gap: space.xs, minWidth: 0 },
})
