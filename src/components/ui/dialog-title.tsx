import * as stylex from '@stylexjs/stylex'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import type { ComponentProps } from 'react'
import { control, text } from '@/styles/tokens.stylex'

export function DialogTitle(props: ComponentProps<typeof BaseDialog.Title>) {
  return <BaseDialog.Title {...props} {...stylex.props(styles.title)} />
}

const styles = stylex.create({
  // As tall as a control, so it shares a row with the close button.
  title: {
    display: 'flex',
    alignItems: 'center',
    minHeight: control.height,
    margin: 0,
    fontSize: text.lg,
    fontWeight: 600,
    lineHeight: 1.4,
  },
})
