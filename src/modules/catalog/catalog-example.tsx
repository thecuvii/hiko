import { Suspense, useEffect, useRef, useState } from 'react'
import { CatchBoundary } from '@tanstack/react-router'
import { Text } from '@/components/ui/text'
import type { CatalogEntry } from './catalog-entries'

// Previews smaller than this on screen are unreadable, so zooming out never jumps the queue for them.
const minimumScale = 0.2
const margin = 240

// Off-screen previews mount in canvas order while the browser is idle, as many as fit in each idle period, so
// their modules load in parallel and every group reaches its real size without one long frame.
const queue: (() => void)[] = []
let pumping = false
const pump = (deadline?: IdleDeadline) => {
  let budget = deadline ? Number.POSITIVE_INFINITY : 4
  do queue.shift()?.()
  while (queue.length > 0 && --budget > 0 && (!deadline || deadline.timeRemaining() > 4))
  if (queue.length === 0) {
    pumping = false
    return
  }
  // Safari has no idle callbacks; a short timer keeps the queue moving there.
  const idle = window.requestIdleCallback as typeof window.requestIdleCallback | undefined
  if (idle) window.requestIdleCallback(pump, { timeout: 500 })
  else window.setTimeout(pump, 16)
}
const enqueue = (mount: () => void) => {
  queue.push(mount)
  if (!pumping) {
    pumping = true
    window.setTimeout(() => pump(), 0)
  }
  return () => {
    const index = queue.indexOf(mount)
    if (index !== -1) queue.splice(index, 1)
  }
}

// One preview, isolated so a failing or loading example never affects its neighbors. It mounts as soon as the
// resting camera shows it at a readable size, otherwise when the idle queue reaches it, then stays mounted so its
// state survives panning away. Pending markers tell the camera that the layout is still growing.
export function CatalogExample({ entry }: { entry: CatalogEntry }) {
  const [mounted, setMounted] = useState(false)
  const placeholder = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = placeholder.current
    if (mounted || !element) return
    const mount = () => setMounted(true)
    const check = () => {
      const box = element.getBoundingClientRect()
      const scale = box.width / Math.max(1, element.offsetWidth)
      const visible =
        box.right > -margin &&
        box.bottom > -margin &&
        box.left < window.innerWidth + margin &&
        box.top < window.innerHeight + margin
      if (visible && scale >= minimumScale) mount()
    }
    const dequeue = enqueue(mount)
    document.addEventListener('catalogcameraidle', check)
    return () => {
      dequeue()
      document.removeEventListener('catalogcameraidle', check)
    }
  }, [mounted])
  if (!mounted)
    return (
      <div ref={placeholder} data-catalog-pending>
        <Text size="sm">Loading preview…</Text>
      </div>
    )
  const Preview = entry.Preview
  return (
    <CatchBoundary
      getResetKey={() => entry.id}
      errorComponent={() => <Text>Could not render this preview. Reload the page to try again.</Text>}
    >
      <Suspense
        fallback={
          <span data-catalog-pending>
            <Text role="status">Loading preview…</Text>
          </span>
        }
      >
        <Preview />
      </Suspense>
    </CatchBoundary>
  )
}
