import * as stylex from '@stylexjs/stylex'
import { Select } from '@base-ui/react/select'
import type { ComponentProps } from 'react'

export function SelectValue(props: ComponentProps<typeof Select.Value>) {
  return <Select.Value {...props} {...stylex.props(styles.value)} />
}

const styles = stylex.create({
  value: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
})
