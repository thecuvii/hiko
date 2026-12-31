import type { RefObject } from 'react'

// A successful save removes the popup and its trigger. Keep focus in the remaining workspace.
export function useRouteWorkspaceFocusReturn(trigger: RefObject<HTMLButtonElement | null>) {
  return function finalFocus() {
    const element = trigger.current
    return element?.isConnected
      ? element
      : document.querySelector<HTMLElement>('[data-route-canvas]')?.closest<HTMLElement>('[role="dialog"]')
  }
}
