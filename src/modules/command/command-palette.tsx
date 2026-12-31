import { CommandContent } from '@/components/ui/command-content'
import { Dialog } from '@/components/ui/dialog'
import { CommandLinksSteps } from './command-links-steps'
import { CommandSteps } from './command-steps'
import { useCommandContext } from './use-command-context'
import { useCommandPalette } from './use-command-palette'

// The workspace command palette, opened with ⌘K or Ctrl+K from any page; the workspace layout listens for the
// shortcut. It carries the page's links in context, so changes act on the checked or open links. Escape steps
// back before it closes, and focus returns to whatever opened it while that is still on the page, unless a
// command moved it elsewhere.
export function CommandPalette() {
  const palette = useCommandPalette()
  const context = useCommandContext()
  const { step, opener } = palette
  return (
    <Dialog
      open={palette.open}
      onOpenChange={(open, details) => {
        if (open) return palette.show()
        if (details.reason === 'escape-key' && step.kind !== 'root') {
          details.cancel()
          return palette.go(
            step.kind === 'review'
              ? step.back
              : step.kind === 'ask'
                ? { kind: 'root', query: step.text }
                : { kind: 'root' },
          )
        }
        palette.hide()
      }}
    >
      <CommandContent
        aria-label="Command palette"
        finalFocus={() => (opener ? opener.isConnected && opener : false)}
      >
        {context.onLinksPage ? (
          <CommandLinksSteps step={step} />
        ) : (
          <CommandSteps step={step} context={context} />
        )}
      </CommandContent>
    </Dialog>
  )
}
