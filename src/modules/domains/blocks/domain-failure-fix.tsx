import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The fix in words, any record to add with its copy button, then actions such as Check now at the end.
export function DomainFailureFix(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.fix)} />
}

const styles = stylex.create({
  fix: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: space.sm, rowGap: space.xs },
})
