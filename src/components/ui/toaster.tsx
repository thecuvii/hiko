import * as stylex from '@stylexjs/stylex'
import { Toast } from '@base-ui/react/toast'
import { space } from '@/styles/tokens.stylex'
import { ToastItem } from './toast-item'
import { toastManager } from './toast-manager'
import type { ToastData } from './toast-manager'
import { useUndoShortcut } from './use-undo-shortcut'

// Mounted once at the root; shows toasts raised through notify.
export function Toaster() {
  return (
    <Toast.Provider toastManager={toastManager} limit={3}>
      <Toast.Portal>
        <Toast.Viewport {...stylex.props(styles.viewport)}>
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

function ToastList() {
  useUndoShortcut()
  return Toast.useToastManager<ToastData>().toasts.map((toast) => <ToastItem key={toast.id} toast={toast} />)
}

const styles = stylex.create({
  viewport: {
    position: 'fixed',
    zIndex: 50,
    insetInlineEnd: space.lg,
    bottom: space.lg,
    display: 'flex',
    flexDirection: 'column-reverse',
    alignItems: 'flex-end',
    gap: space.sm,
    width: 'min(360px, calc(100vw - 32px))',
    outline: 'none',
  },
})
