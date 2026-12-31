import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// The paths under a hostname: DomainPathRows, each followed by its DomainFailure if any.
export function DomainPathList(props: ComponentProps<'ul'>) {
  return <ul {...props} {...stylex.props(styles.list)} />
}

const styles = stylex.create({
  list: { display: 'flex', flexDirection: 'column', margin: 0, padding: 0, listStyle: 'none' },
})
