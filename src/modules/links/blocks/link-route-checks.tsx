import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// Numbering records gate priority without drawing independent branches from the incoming click.
export function LinkRouteChecks(props: ComponentProps<'ol'>) {
  return <ol {...props} {...stylex.props(styles.checks)} />
}

const styles = stylex.create({
  checks: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    minWidth: 0,
    margin: 0,
    paddingInlineStart: space.lg,
  },
})
