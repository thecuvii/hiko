import { useId } from 'react'
import * as stylex from '@stylexjs/stylex'
import { content, effect } from '@/styles/tokens.stylex'

// Site artwork is absent or unavailable; neither state implies that the destination link is broken.
export function SiteIconFallback({ state, size }: { state: 'missing' | 'broken'; size: number }) {
  const gradientId = useId()
  const ink = `url(#${gradientId})`
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke={ink}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...stylex.props(styles.artwork)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={content.iconInkTop} />
          <stop offset="1" stopColor={content.iconInkBottom} />
        </linearGradient>
      </defs>
      {state === 'missing' ? (
        <>
          <circle cx="12" cy="12" r="8.5" strokeWidth="1.9" />
          <ellipse cx="12" cy="12" rx="3.5" ry="8.5" strokeWidth="1.5" />
          <path d="M3.5 12h17" strokeWidth="1.5" />
        </>
      ) : (
        <>
          <path d="M14 4H6a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V9" strokeWidth="1.9" />
          <circle cx="8" cy="9" r="1.4" fill={ink} stroke="none" />
          <path d="m4 17 5-5 4 4 3-3 5 4" strokeWidth="1.6" />
          <path d="m20 3-5 5m0-5 5 5" strokeWidth="2" />
        </>
      )}
    </svg>
  )
}

const styles = stylex.create({
  artwork: { display: 'block', gridArea: '1 / 1', overflow: 'visible', filter: effect.iconNeutralMark },
})
