import * as stylex from '@stylexjs/stylex'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { CloseIcon } from '@/components/icons/close-icon'
import type { ComponentProps } from 'react'
import { background, border, content, control, effect, radius, space } from '@/styles/tokens.stylex'
import { Button } from './button'

// The centered panel over a scrim; its close button lines up with the DialogHeader title row.
export function DialogContent({
  xstyle,
  closeXstyle,
  children,
  ...props
}: ComponentProps<typeof BaseDialog.Popup> & {
  xstyle?: stylex.StyleXStyles
  closeXstyle?: stylex.StyleXStyles
}) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop {...stylex.props(styles.backdrop)} />
      <BaseDialog.Popup {...props} {...stylex.props(styles.popup, xstyle)}>
        {children}
        <BaseDialog.Close
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Close" xstyle={[styles.close, closeXstyle]} />
          }
        >
          <CloseIcon />
        </BaseDialog.Close>
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  )
}

const styles = stylex.create({
  backdrop: { position: 'fixed', inset: 0, backgroundColor: background.scrim },
  popup: {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 'min(460px, calc(100vw - 32px))',
    maxHeight: 'calc(100dvh - 32px)',
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    padding: space.xl,
    boxSizing: 'border-box',
    color: content.primary,
    backgroundColor: background.surface,
    // A border rather than a painted edge, so full-bleed sections such as DialogFooter stay inside it.
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: border.default,
    borderRadius: radius.lg,
    boxShadow: effect.overlay,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  // Centered on the DialogTitle row at the top of the padding box.
  close: {
    position: 'absolute',
    top: `calc(${space.xl} + (${control.height} - ${control.heightSm}) / 2)`,
    insetInlineEnd: space.xl,
  },
})
