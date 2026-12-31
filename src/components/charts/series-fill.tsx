import { useId } from 'react'

// The soft fill under a series line, fading from the line's color through currentColor to nothing at the
// baseline. Takes the closed area path in the chart's own coordinates.
export function SeriesFill({ d }: { d: string }) {
  const id = useId()
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity={0.14} />
          <stop offset="1" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
    </>
  )
}
