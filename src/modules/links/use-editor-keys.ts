import { useEffect, useEffectEvent } from 'react'

// Escape that belongs to an open popup, such as a select or a dialog, never reaches the page. An open
// node only controls an inline panel, so Escape on it still closes that panel.
const ownedByPopup = (target: EventTarget | null) =>
  target instanceof Element &&
  Boolean(
    target.closest(
      '[aria-haspopup][aria-expanded="true"], [role="combobox"][aria-expanded="true"], [role="dialog"], [role="listbox"], [role="menu"]',
    ),
  )

// Cmd/Ctrl+S saves and Escape leaves editing, wherever focus is on the page. Synchronizes with the
// document's keyboard events, the one external system here. Capture reserves draft history before a saved
// toast can consume the same shortcut; an unavailable draft operation leaves the toast shortcut alone.
export function useEditorKeys(
  enabled: boolean,
  onSave: () => void,
  onEscape: () => void,
  history?: { canUndo: boolean; canRedo: boolean; undo: () => void; redo: () => void },
) {
  const save = useEffectEvent(onSave)
  const escape = useEffectEvent(onEscape)
  const replay = useEffectEvent((redo: boolean) => {
    if (!history || (redo ? !history.canRedo : !history.canUndo)) return false
    if (redo) history.redo()
    else history.undo()
    return true
  })
  useEffect(() => {
    if (!enabled) return
    const listener = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return
      // Composer-owned menus portal outside its dialog; their target ancestry cannot identify ownership.
      if (document.querySelector('[data-link-composer]')) return
      const dialog = event.target instanceof Element ? event.target.closest('[role="dialog"]') : null
      if (dialog && !dialog.hasAttribute('data-link-route-editor')) return
      const command = event.metaKey || event.ctrlKey
      const key = event.key.toLowerCase()
      const editing =
        event.target instanceof Element &&
        Boolean(event.target.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]'))
      if (command && !event.altKey && key === 's') {
        event.preventDefault()
        save()
      } else if (command && !event.altKey && !editing && (key === 'z' || key === 'y')) {
        if (replay(key === 'y' || event.shiftKey)) event.preventDefault()
      } else if (event.key === 'Escape' && !event.defaultPrevented && !ownedByPopup(event.target)) escape()
    }
    document.addEventListener('keydown', listener, true)
    return () => document.removeEventListener('keydown', listener, true)
  }, [enabled])
}
