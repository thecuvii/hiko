import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The composer's form, then a LinkComposerAside with what visitors will see.
export function LinkComposerColumns(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.columns)} />
}

const styles = stylex.create({
  columns: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 300px',
    gap: space.xl,
    alignItems: 'start',
  },
})
