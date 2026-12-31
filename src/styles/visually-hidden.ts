import * as stylex from '@stylexjs/stylex'

// Keeps text available to assistive technology without showing it.
export const visuallyHidden = stylex.create({
  root: {
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    borderWidth: 0,
  },
})
