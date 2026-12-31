import { useId, useLayoutEffect, useRef, useState } from 'react'

// Moves focus into a panel opened from the Add rule menu or a header part; a module-level ref keeps one
// identity, so React calls it once per mount.
const focusFirstControl = (panel: HTMLElement | null) =>
  (
    panel?.querySelector<HTMLElement>(
      'input:not(:disabled), textarea:not(:disabled), button:not(:disabled), [tabindex]:not([tabindex="-1"])',
    ) ?? panel
  )?.focus()

// Which node is open, one at a time. Keys are node names, or geo:<row id> for one country rule.
// Closing returns focus to the node after the canvas becomes visible again.
// A node given at the start opens with focus inside it, as when a link leads straight to it.
export function useLinkNodePanels(initial?: string) {
  const base = useId()
  const [open, setOpen] = useState<string | null>(initial ?? null)
  const [focusing, setFocusing] = useState<string | null>(initial ?? null)
  const returningFocus = useRef<HTMLElement | null>(null)
  const returnKey = useRef<string | undefined>(undefined)
  const nodeId = (key: string) => `${base}-node-${key}`
  const nodeElement = (key?: string) => (key ? document.getElementById(nodeId(key)) : null)
  useLayoutEffect(() => {
    const target = returningFocus.current
    if (!target) return
    returningFocus.current = null
    // A newly selected inspector takes focus through panelRef instead.
    if (open !== null) return
    // Restore once the narrow canvas is visible, before the dialog handles lost focus.
    if (target.isConnected) target.focus()
  })
  return {
    open,
    nodeId,
    panelId: (key: string) => `${base}-panel-${key}`,
    // A ref for the open panel: it takes focus only when opened from the Add rule menu or a header part.
    panelRef: (key: string) => (focusing === key ? focusFirstControl : undefined),
    select: (key: string, focus = false) => {
      returnKey.current = undefined
      setFocusing(focus ? key : null)
      setOpen(key)
    },
    // Focus moves into the panel when it does not follow its node, as with the header's parts. When closing finds
    // the node gone, such as a chip the panel's own edits removed, focus goes to the returnTo node instead.
    toggle: (key: string, focus = false, returnTo?: string) => {
      returnKey.current = returnTo
      setFocusing(focus ? key : null)
      setOpen((current) => (current === key ? null : key))
    },
    close: () => {
      // Capture the element before closing changes its country-key alias.
      returningFocus.current = open ? (nodeElement(open) ?? nodeElement(returnKey.current)) : null
      setFocusing(null)
      setOpen(null)
    },
    // View and pane controls retain their own focus when dismissing the inspector.
    clear: () => {
      returnKey.current = undefined
      returningFocus.current = null
      setFocusing(null)
      setOpen(null)
    },
  }
}
