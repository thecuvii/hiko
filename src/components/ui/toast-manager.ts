import { Toast } from '@base-ui/react/toast'

// What a toast carries besides its text: the action a keyboard shortcut can run, such as Undo.
export type ToastData = { action?: () => void }

// One queue for the whole app, so toasts can be raised outside React, such as in mutation callbacks.
export const toastManager = Toast.createToastManager<ToastData>()
