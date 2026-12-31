import * as stylex from '@stylexjs/stylex'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import type { ComponentProps } from 'react'
import { background, border, content, effect, radius } from '@/styles/tokens.stylex'

// The palette panel inside a Dialog, high on the screen so its list grows downward without moving the input.
// Stack a CommandHeader, a CommandList or CommandBody, then a CommandFooter.
export function CommandContent(props: ComponentProps<typeof BaseDialog.Popup>) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop {...stylex.props(styles.backdrop)} />
      <BaseDialog.Popup {...props} {...stylex.props(styles.popup)} />
    </BaseDialog.Portal>
  )
}

const styles = stylex.create({
  backdrop: { position: 'fixed', inset: 0, backgroundColor: background.scrim },
  popup: {
    position: 'fixed',
    top: '12vh',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    flexDirection: 'column',
    width: 'min(640px, calc(100vw - 32px))',
    maxHeight: 'min(520px, 76vh)',
    overflow: 'hidden',
    boxSizing: 'border-box',
    color: content.primary,
    backgroundColor: background.surface,
    // A border rather than a painted edge, so the CommandFooter background stays inside it.
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: border.default,
    borderRadius: radius.lg,
    boxShadow: effect.overlay,
  },
})
