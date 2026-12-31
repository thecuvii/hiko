import { useEffect, useRef } from 'react'

type View = { x: number; y: number; scale: number }

const minScale = 0.05
const maxScale = 2
const margin = 48
const visibleStrip = 96
const defaultView: View = { x: margin, y: margin, scale: 1 }
const storageVersion = 1
const maxStoredLength = 512
const panStep = 80
const zoomStep = 1.25

// The canvas camera: pan and zoom around the pointer, touch pan and pinch, keyboard navigation from the canvas
// shell, focus reveal, in-canvas hash links and a persisted view. It moves the world element only; previews keep
// their own pointer, wheel, key and scroll handling.
export function useCatalogCamera(storageKey: string) {
  const viewport = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const camera = useRef<ReturnType<typeof createCamera> | null>(null)
  useEffect(() => {
    if (!viewport.current || !world.current) return
    const instance = createCamera(viewport.current, world.current, storageKey)
    camera.current = instance
    return () => {
      instance.destroy()
      camera.current = null
    }
  }, [storageKey])
  return {
    viewport,
    world,
    fit: () => camera.current?.fit(),
    reset: () => camera.current?.reset(),
  }
}

function createCamera(viewport: HTMLDivElement, world: HTMLDivElement, storageKey: string) {
  let view = readView(storageKey) ?? defaultView
  let worldSize = { width: world.offsetWidth, height: world.offsetHeight }
  let viewportSize = { width: viewport.clientWidth, height: viewport.clientHeight }
  let frame = 0
  let saveTimer = 0
  let settleTimer = 0
  let idleTimer = 0
  // A linked group or example, or the fitted view, is kept while previews load and resize, until the person moves
  // the camera.
  let follow: Element | 'fit' | null = null
  let settled = false
  let spaceHeld = false
  // Only focus the person moved with the keyboard is revealed; previews that focus on mount leave the camera alone.
  let keyboardFocus = false
  // Pointers this canvas captured, and the view and positions a pan or pinch measures from.
  const pointers = new Map<number, { x: number; y: number }>()
  let gesture: { view: View; points: { x: number; y: number }[] } | null = null
  let beforeGesture: View | null = null

  const clamp = (next: View): View => {
    if (![next.x, next.y, next.scale].every(Number.isFinite)) return view
    const scale = Math.min(maxScale, Math.max(minScale, next.scale))
    // Previews are still loading and the world is still growing; a saved view stays where it was.
    if (!settled) return { x: next.x, y: next.y, scale }
    // Keep a strip of the world on screen, so the canvas can never be lost entirely.
    const x = Math.min(
      viewportSize.width - visibleStrip,
      Math.max(visibleStrip - worldSize.width * scale, next.x),
    )
    const y = Math.min(
      viewportSize.height - visibleStrip,
      Math.max(visibleStrip - worldSize.height * scale, next.y),
    )
    return { x, y, scale }
  }

  // One transform write per frame; sizes are cached by the resize observer, so frames never read layout.
  const apply = () => {
    frame = 0
    world.style.transform = `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`
  }
  // Once the camera rests, previews check whether they are now in view and large enough to load.
  const announceIdle = () => {
    window.clearTimeout(idleTimer)
    idleTimer = window.setTimeout(
      () => world.dispatchEvent(new Event('catalogcameraidle', { bubbles: true })),
      150,
    )
  }
  const set = (next: View) => {
    view = clamp(next)
    if (!frame) frame = requestAnimationFrame(apply)
    window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(() => writeView(storageKey, view), 300)
    announceIdle()
  }
  const zoomAt = (point: { x: number; y: number }, scale: number) => {
    const next = Math.min(maxScale, Math.max(minScale, scale))
    const worldX = (point.x - view.x) / view.scale
    const worldY = (point.y - view.y) / view.scale
    set({ x: point.x - worldX * next, y: point.y - worldY * next, scale: next })
  }
  const center = () => ({ x: viewportSize.width / 2, y: viewportSize.height / 2 })

  const fitNow = () => {
    const scale = Math.min(
      1,
      (viewportSize.width - margin * 2) / worldSize.width,
      (viewportSize.height - margin * 2) / worldSize.height,
    )
    set({
      x: (viewportSize.width - worldSize.width * scale) / 2,
      y: Math.max(margin, (viewportSize.height - worldSize.height * scale) / 2),
      scale,
    })
  }
  const fit = () => {
    follow = 'fit'
    fitNow()
  }
  const reset = () => {
    follow = null
    set(defaultView)
  }

  // Brings an element into view at full size, aligned to the top left, or fitted when it is wider.
  const reveal = (element: Element) => {
    const box = element.getBoundingClientRect()
    const viewportBox = viewport.getBoundingClientRect()
    const left = (box.left - viewportBox.left - view.x) / view.scale
    const top = (box.top - viewportBox.top - view.y) / view.scale
    const width = box.width / view.scale
    const scale = Math.min(1, (viewportSize.width - margin * 2) / width)
    set({ x: margin - left * scale, y: margin - top * scale, scale })
  }
  const revealHash = () => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    const target = id ? document.getElementById(id) : null
    if (!target || !world.contains(target)) return
    follow = target
    reveal(target)
  }

  // Keyboard focus outside the visible area moves the camera by the least distance that shows it.
  const onFocusIn = (event: FocusEvent) => {
    const target = event.target
    if (!(target instanceof Element) || !world.contains(target) || !keyboardFocus) return
    const box = target.getBoundingClientRect()
    const viewportBox = viewport.getBoundingClientRect()
    const shift = (start: number, end: number, size: number) => {
      if (end - start > size - margin * 2 || start < margin) return margin - start
      if (end > size - margin) return size - margin - end
      return 0
    }
    const dx = shift(box.left - viewportBox.left, box.right - viewportBox.left, viewportSize.width)
    const dy = shift(box.top - viewportBox.top, box.bottom - viewportBox.top, viewportSize.height)
    if (dx || dy) set({ ...view, x: view.x + dx, y: view.y + dy })
  }

  const onWheel = (event: WheelEvent) => {
    follow = null
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewportSize.height : 1
    const point = localPoint(viewport, event)
    if (event.ctrlKey || event.metaKey) {
      // Trackpad pinch arrives as a wheel with ctrlKey; zoom around the cursor rather than the page.
      event.preventDefault()
      zoomAt(point, view.scale * Math.exp((-event.deltaY * unit) / 400))
      return
    }
    if (canScroll(event.target, viewport, event.deltaX, event.deltaY)) return
    event.preventDefault()
    set({ ...view, x: view.x - event.deltaX * unit, y: view.y - event.deltaY * unit })
  }

  const baseline = () => {
    gesture = pointers.size > 0 ? { view, points: [...pointers.values()].slice(0, 2) } : null
  }
  const release = () => {
    for (const id of pointers.keys()) {
      if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id)
    }
    pointers.clear()
    gesture = null
    beforeGesture = null
    spaceHeld = false
    delete viewport.dataset.panning
    delete viewport.dataset.space
  }
  const onPointerDown = (event: PointerEvent) => {
    follow = null
    if (event.pointerType === 'mouse' && event.button !== 0 && event.button !== 1) return
    const target = event.target instanceof Element ? event.target : null
    const empty = !target?.closest('[data-catalog-preview], [data-catalog-controls]')
    const override = (spaceHeld && event.button === 0) || event.button === 1
    if (!empty && !override) return
    // Panning never selects text or moves focus into a preview it starts over.
    event.preventDefault()
    if (pointers.size === 0) {
      beforeGesture = view
      viewport.focus({ preventScroll: true })
    }
    viewport.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, localPoint(viewport, event))
    viewport.dataset.panning = ''
    baseline()
  }
  const onPointerMove = (event: PointerEvent) => {
    if (!pointers.has(event.pointerId) || !gesture) return
    pointers.set(event.pointerId, localPoint(viewport, event))
    const current = [...pointers.values()].slice(0, 2)
    const start = gesture.points
    if (current.length === 1 || start.length === 1) {
      set({
        ...gesture.view,
        x: gesture.view.x + current[0].x - start[0].x,
        y: gesture.view.y + current[0].y - start[0].y,
      })
      return
    }
    // Pinch: the world point under the first midpoint follows the current midpoint.
    const startMid = midpoint(start)
    const mid = midpoint(current)
    const scale = Math.min(
      maxScale,
      Math.max(minScale, (gesture.view.scale * distance(current)) / Math.max(1, distance(start))),
    )
    const worldX = (startMid.x - gesture.view.x) / gesture.view.scale
    const worldY = (startMid.y - gesture.view.y) / gesture.view.scale
    set({ x: mid.x - worldX * scale, y: mid.y - worldY * scale, scale })
  }
  const onPointerEnd = (event: PointerEvent) => {
    if (!pointers.delete(event.pointerId)) return
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId)
    baseline()
    if (pointers.size === 0) {
      beforeGesture = null
      delete viewport.dataset.panning
    }
  }

  // Canvas shortcuts apply only while the shell itself has focus; previews keep every key.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.target !== viewport || event.altKey || event.ctrlKey || event.metaKey) return
    follow = null
    const step = event.shiftKey ? panStep * 4 : panStep
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    }
    const move = moves[event.key]
    if (move) set({ ...view, x: view.x + move[0], y: view.y + move[1] })
    else if (event.key === '+' || event.key === '=') zoomAt(center(), view.scale * zoomStep)
    else if (event.key === '-' || event.key === '_') zoomAt(center(), view.scale / zoomStep)
    else if (event.key === '0') reset()
    else if (event.key === '1') fit()
    else if (event.key === ' ') {
      spaceHeld = true
      viewport.dataset.space = ''
    } else if (event.key === 'Escape' && beforeGesture) {
      const restore = beforeGesture
      release()
      set(restore)
    } else return
    event.preventDefault()
  }
  const onKeyUp = (event: KeyboardEvent) => {
    if (event.key !== ' ') return
    spaceHeld = false
    delete viewport.dataset.space
  }
  const onKeyIntent = (event: KeyboardEvent) => {
    if (event.key === 'Tab' || event.key.startsWith('Arrow')) keyboardFocus = true
  }
  const onPointerIntent = () => {
    keyboardFocus = false
  }
  const onVisibility = () => {
    if (document.hidden) release()
  }

  // Same-page hash links move the camera to a canvas group or example; other links stay inert so a preview
  // never navigates away from the canvas. Portals render outside the viewport, so this listens on the document.
  const onClick = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (!(link instanceof HTMLAnchorElement)) return
    event.preventDefault()
    const url = new URL(link.href, window.location.href)
    if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash)
      return
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)))
    if (!target || !world.contains(target)) return
    window.history.replaceState(window.history.state, '', url.hash)
    follow = target
    reveal(target)
  }

  // Sizes change as previews load and expand. Groups are laid out in normal flow, so they never overlap; the camera
  // only keeps a followed element or the fitted view in place. Bounds apply once every preview has loaded.
  const observer = new ResizeObserver(() => {
    worldSize = { width: world.offsetWidth, height: world.offsetHeight }
    viewportSize = { width: viewport.clientWidth, height: viewport.clientHeight }
    announceIdle()
    if (follow === 'fit') fitNow()
    else if (follow) reveal(follow)
    if (settled) return
    window.clearTimeout(settleTimer)
    const settle = () => {
      if (world.querySelector('[data-catalog-pending]')) {
        settleTimer = window.setTimeout(settle, 200)
        return
      }
      settled = true
      set(view)
    }
    settleTimer = window.setTimeout(settle, 400)
  })
  observer.observe(world)
  observer.observe(viewport)

  viewport.addEventListener('wheel', onWheel, { passive: false })
  viewport.addEventListener('pointerdown', onPointerDown)
  viewport.addEventListener('pointermove', onPointerMove)
  viewport.addEventListener('pointerup', onPointerEnd)
  viewport.addEventListener('pointercancel', onPointerEnd)
  viewport.addEventListener('lostpointercapture', onPointerEnd)
  viewport.addEventListener('keydown', onKeyDown)
  viewport.addEventListener('focusin', onFocusIn)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('hashchange', revealHash)
  window.addEventListener('keydown', onKeyIntent, true)
  window.addEventListener('pointerdown', onPointerIntent, true)
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange', onVisibility)
  document.addEventListener('click', onClick, true)
  set(view)
  revealHash()

  return {
    fit,
    reset,
    destroy: () => {
      release()
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.clearTimeout(settleTimer)
      window.clearTimeout(saveTimer)
      window.clearTimeout(idleTimer)
      writeView(storageKey, view)
      viewport.removeEventListener('wheel', onWheel)
      viewport.removeEventListener('pointerdown', onPointerDown)
      viewport.removeEventListener('pointermove', onPointerMove)
      viewport.removeEventListener('pointerup', onPointerEnd)
      viewport.removeEventListener('pointercancel', onPointerEnd)
      viewport.removeEventListener('lostpointercapture', onPointerEnd)
      viewport.removeEventListener('keydown', onKeyDown)
      viewport.removeEventListener('focusin', onFocusIn)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('hashchange', revealHash)
      window.removeEventListener('keydown', onKeyIntent, true)
      window.removeEventListener('pointerdown', onPointerIntent, true)
      window.removeEventListener('blur', release)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('click', onClick, true)
    },
  }
}

const localPoint = (element: Element, event: { clientX: number; clientY: number }) => {
  const box = element.getBoundingClientRect()
  return { x: event.clientX - box.left, y: event.clientY - box.top }
}
const midpoint = ([a, b]: { x: number; y: number }[]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
const distance = ([a, b]: { x: number; y: number }[]) => Math.hypot(a.x - b.x, a.y - b.y)

// A wheel over a preview scrolls the nearest element that can still move that way; the canvas pans otherwise.
const canScroll = (target: EventTarget | null, boundary: Element, dx: number, dy: number) => {
  for (
    let node = target instanceof Element ? target : null;
    node && node !== boundary;
    node = node.parentElement
  ) {
    const style = getComputedStyle(node)
    const scrollsY = /auto|scroll/.test(style.overflowY) && node.scrollHeight > node.clientHeight
    const scrollsX = /auto|scroll/.test(style.overflowX) && node.scrollWidth > node.clientWidth
    if (
      scrollsY &&
      ((dy > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) ||
        (dy < 0 && node.scrollTop > 0))
    )
      return true
    if (
      scrollsX &&
      ((dx > 0 && node.scrollLeft + node.clientWidth < node.scrollWidth - 1) ||
        (dx < 0 && node.scrollLeft > 0))
    )
      return true
  }
  return false
}

// Version 1 stores the camera alone. Anything else, including older group layouts, is discarded for defaults.
const readView = (key: string): View | null => {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return null
    const data: unknown = raw.length <= maxStoredLength ? JSON.parse(raw) : null
    const stored =
      typeof data === 'object' &&
      data !== null &&
      'version' in data &&
      data.version === storageVersion &&
      'camera' in data
        ? data.camera
        : null
    const camera =
      typeof stored === 'object' &&
      stored !== null &&
      'x' in stored &&
      'y' in stored &&
      'scale' in stored &&
      typeof stored.x === 'number' &&
      typeof stored.y === 'number' &&
      typeof stored.scale === 'number' &&
      Number.isFinite(stored.x) &&
      Number.isFinite(stored.y) &&
      Math.abs(stored.x) < 1e6 &&
      Math.abs(stored.y) < 1e6 &&
      stored.scale >= minScale &&
      stored.scale <= maxScale
        ? { x: stored.x, y: stored.y, scale: stored.scale }
        : null
    if (!camera) window.localStorage.removeItem(key)
    return camera
  } catch {
    return null
  }
}

const writeView = (key: string, view: View) => {
  try {
    window.localStorage.setItem(key, JSON.stringify({ version: storageVersion, camera: view }))
  } catch {
    // Storage may be unavailable or full; the camera simply starts from its default next time.
  }
}
