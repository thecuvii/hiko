import * as stylex from '@stylexjs/stylex'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import type { ComponentProps } from 'react'
import { content } from '@/styles/tokens.stylex'

export function DialogDescription(props: ComponentProps<typeof BaseDialog.Description>) {
  return <BaseDialog.Description {...props} {...stylex.props(styles.description)} />
}

const styles = stylex.create({
  description: { margin: 0, color: content.secondary, lineHeight: 1.5, textWrap: 'pretty' },
})
