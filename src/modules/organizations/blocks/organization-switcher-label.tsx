import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// An organization name that takes the free width and truncates.
export function OrganizationSwitcherLabel(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.label)} />
}

const styles = stylex.create({
  label: { flexGrow: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
})
