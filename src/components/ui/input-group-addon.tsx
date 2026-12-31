import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, control } from '@/styles/tokens.stylex'

// A decorative leading icon inside an InputGroup.
export function InputGroupAddon(props: ComponentProps<'span'>) {
  return <span aria-hidden="true" {...props} {...stylex.props(styles.addon)} />
}

const styles = stylex.create({
  addon: {
    position: 'absolute',
    insetInlineStart: control.paddingInline,
    top: '50%',
    transform: 'translateY(-50%)',
    display: 'flex',
    color: content.secondary,
    pointerEvents: 'none',
  },
})
