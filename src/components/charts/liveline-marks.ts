import * as stylex from '@stylexjs/stylex'
import { background, border, radius } from '@/styles/tokens.stylex'

// The marks every liveline shares, as Home's Traffic draws them: a solid zero baseline under quieter
// gridlines, and a small open ring where a line ends, in the line's color through currentColor, placed by
// its center.
export const livelineMarks = stylex.create({
  baseline: { fill: 'none', stroke: border.default, strokeWidth: 1 },
  openEndpoint: {
    position: 'absolute',
    boxSizing: 'border-box',
    width: 7,
    height: 7,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderStyle: 'solid',
    borderColor: 'currentColor',
    backgroundColor: background.surface,
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
  },
})
