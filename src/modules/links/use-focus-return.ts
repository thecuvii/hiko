import { useState } from 'react'

// A dialog's finalFocus: the element that had focus when it mounted, or the default once that is gone.
// Dialogs mounted already open have no trigger to return to on their own.
export function useFocusReturn() {
  const [opener] = useState(() =>
    typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null,
  )
  return () => (opener?.isConnected ? opener : true)
}
