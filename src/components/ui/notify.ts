import { toastManager } from './toast-manager'

// Reports a transient outcome; errors are announced urgently and stay until dismissed. An action, such as
// Undo, keeps the toast up for 10 seconds and also runs with Cmd+Z (Ctrl+Z).
export function notify(
  message: string,
  tone: 'neutral' | 'error' = 'neutral',
  action?: { label: string; onClick: () => void },
) {
  toastManager.add({
    description: message,
    type: tone,
    priority: tone === 'error' ? 'high' : 'low',
    timeout: tone === 'error' ? 0 : action ? 10_000 : 5000,
    actionProps: action && { children: action.label, onClick: action.onClick },
    data: { action: action?.onClick },
  })
}
