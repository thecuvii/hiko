import { useCallback, useState } from 'react'

// An element's border-box size as it changes, through a callback ref, so a motion wrapper can animate to it.
export function useMeasuredSize() {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      const [box] = entry.borderBoxSize
      // An unchanged size keeps the same object, so the owner does not render again.
      setSize((size) =>
        size?.width === box.inlineSize && size.height === box.blockSize
          ? size
          : { width: box.inlineSize, height: box.blockSize },
      )
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return { ref, size }
}
