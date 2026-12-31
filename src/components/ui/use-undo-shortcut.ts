import { useEffect } from 'react'
import { Toast } from '@base-ui/react/toast'
import type { ToastData } from './toast-manager'

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

// Cmd+Z (Ctrl+Z elsewhere) runs the newest toast's action, such as Undo, so it is reachable without hunting
// for the toast before it times out. Text fields keep their own undo.
export function useUndoShortcut() {
  const manager = Toast.useToastManager<ToastData>()
  // The newest toast comes first.
  const latest = manager.toasts.find((toast) => toast.data?.action)
  // A document-wide key binding is an external system, so it is synchronized with an effect.
  useEffect(() => {
    const run = latest?.data?.action
    if (!latest || !run) return
    const listen = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return
      if (
        event.key.toLowerCase() !== 'z' ||
        !(event.metaKey || event.ctrlKey) ||
        event.shiftKey ||
        event.altKey
      )
        return
      if (typing(event.target)) return
      event.preventDefault()
      run()
      manager.close(latest.id)
    }
    document.addEventListener('keydown', listen)
    return () => document.removeEventListener('keydown', listen)
  }, [latest, manager])
}
