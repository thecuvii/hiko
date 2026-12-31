import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A key's secret beside its copy button, shown once after the key is created or rolled.
export function ApiKeySecret(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.secret)} />
}

const styles = stylex.create({
  secret: { display: 'flex', alignItems: 'center', gap: space.xs, minWidth: 0 },
})
