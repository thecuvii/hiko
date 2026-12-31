import * as stylex from '@stylexjs/stylex'

// Raw values from the design library foundations. Only the token layer reads these.
// Saturated sRGB edge colors keep four L/C decimals so rounding does not trigger gamut mapping.

export const neutral = stylex.defineConsts({
  0: 'oklch(1 0 0)',
  25: 'oklch(0.996 0.001 134.833)',
  50: 'oklch(0.986 0.004 134.849)',
  75: 'oklch(0.974 0.003 134.84)',
  100: 'oklch(0.971 0.004 134.85)',
  150: 'oklch(0.956 0.005 134.85)',
  200: 'oklch(0.92 0.005 134.852)',
  400: 'oklch(0.706 0.006 128.558)',
  450: 'oklch(0.617 0.009 121.733)',
  500: 'oklch(0.548 0.009 121.77)',
  600: 'oklch(0.51 0.01 121.797)',
  700: 'oklch(0.348 0.011 121.983)',
  800: 'oklch(0.297 0.009 124.796)',
  850: 'oklch(0.265 0.008 128.794)',
  875: 'oklch(0.248 0.01 124.912)',
  900: 'oklch(0.231 0.01 124.965)',
  915: 'oklch(0.214 0.01 125.03)',
  925: 'oklch(0.201 0.01 125.087)',
  950: 'oklch(0.165 0.009 129.073)',
})

export const lime = stylex.defineConsts({
  100: 'oklch(0.96 0.046 120.595)',
  200: 'oklch(0.918 0.099 122.38)',
  400: 'oklch(0.939 0.185 124.076)',
  450: 'oklch(0.9295 0.2118 125.227)',
  500: 'oklch(0.903 0.206 124.386)',
  750: 'oklch(0.498 0.106 126.379)',
  800: 'oklch(0.324 0.056 127.012)',
  950: 'oklch(0.28 0.06 126.628)',
})

export const red = stylex.defineConsts({
  50: 'oklch(0.967 0.016 22.08)',
  200: 'oklch(0.793 0.099 13.259)',
  400: 'oklch(0.693 0.198 20.438)',
  500: 'oklch(0.593 0.213 22.738)',
  600: 'oklch(0.547 0.204 23.043)',
  700: 'oklch(0.504 0.168 22.239)',
  950: 'oklch(0.268 0.034 4.04)',
})

export const orange = stylex.defineConsts({
  600: 'oklch(0.554 0.146 45.83)',
  750: 'oklch(0.507 0.148 42.799)',
})

export const green = stylex.defineConsts({
  50: 'oklch(0.965 0.02 138.437)',
  300: 'oklch(0.829 0.106 138.785)',
  500: 'oklch(0.652 0.081 138.627)',
  700: 'oklch(0.47 0.112 141.815)',
  950: 'oklch(0.269 0.032 156.716)',
})

export const amber = stylex.defineConsts({
  50: 'oklch(0.97 0.03 83.635)',
  300: 'oklch(0.832 0.104 78.347)',
  800: 'oklch(0.484 0.103 66.163)',
  950: 'oklch(0.279 0.029 68.454)',
})

// Library values that sit outside the palette scales.
export const material = stylex.defineConsts({
  brandGradientEnd: 'oklch(0.9255 0.222 125.888)',
  focusLight: 'oklch(0.88 0.206 124.386)',
  focusDark: 'oklch(0.902 0.222 125.887)',
  dangerHoverLight: 'oklch(0.574 0.213 23.139)',
  dangerHoverDark: 'oklch(0.667 0.208 20.834)',
  dangerPressedDark: 'oklch(0.641 0.208 21.045)',
  dangerOnDark: 'oklch(0.228 0.066 15.448)',
  liveStage: 'oklch(0.226 0.004 264.485)',
  liveGlassSurface: 'oklch(0.135 0.005 285.762 / 0.64)',
  liveGlassEndpoint: 'oklch(0.277 0 0 / 0.95)',
  liveGlassTextPrimary: 'oklch(0.964 0.001 286.375)',
  liveGlassTextControl: 'oklch(0.935 0.004 286.322)',
  liveGlassTextSecondary: 'oklch(0.796 0.008 278.603)',
  liveGlassTextMuted: 'oklch(0.665 0.012 280.368)',
})

// Alpha steps, keyed by opacity percent.
export const black = stylex.defineConsts({
  2: 'oklch(0 0 0 / 0.02)',
  4: 'oklch(0 0 0 / 0.039)',
  6: 'oklch(0 0 0 / 0.059)',
  8: 'oklch(0 0 0 / 0.078)',
  10: 'oklch(0 0 0 / 0.102)',
  12: 'oklch(0 0 0 / 0.122)',
  14: 'oklch(0 0 0 / 0.141)',
  16: 'oklch(0 0 0 / 0.161)',
  20: 'oklch(0 0 0 / 0.2)',
  22: 'oklch(0 0 0 / 0.22)',
  30: 'oklch(0 0 0 / 0.302)',
  32: 'oklch(0 0 0 / 0.322)',
  35: 'oklch(0 0 0 / 0.35)',
  40: 'oklch(0 0 0 / 0.4)',
  55: 'oklch(0 0 0 / 0.55)',
  56: 'oklch(0 0 0 / 0.561)',
})

export const white = stylex.defineConsts({
  1.2: 'oklch(1 0 0 / 0.012)',
  3.5: 'oklch(1 0 0 / 0.035)',
  4: 'oklch(1 0 0 / 0.039)',
  5.5: 'oklch(1 0 0 / 0.055)',
  6: 'oklch(1 0 0 / 0.06)',
  7: 'oklch(1 0 0 / 0.071)',
  8: 'oklch(1 0 0 / 0.08)',
  9: 'oklch(1 0 0 / 0.09)',
  14: 'oklch(1 0 0 / 0.141)',
  15: 'oklch(1 0 0 / 0.15)',
  28: 'oklch(1 0 0 / 0.28)',
  35: 'oklch(1 0 0 / 0.35)',
  50: 'oklch(1 0 0 / 0.5)',
  55: 'oklch(1 0 0 / 0.549)',
})

export const limeAlpha = stylex.defineConsts({
  14: 'oklch(0.9198 0.2333 127.106 / 0.141)',
  32: 'oklch(0.9198 0.2333 127.106 / 0.322)',
})

export const radii = stylex.defineConsts({
  4: '4px',
  6: '6px',
  8: '8px',
  12: '12px',
  full: '999px',
})

export const spaces = stylex.defineConsts({
  4: '4px',
  6: '6px',
  8: '8px',
  12: '12px',
  16: '16px',
  24: '24px',
  32: '32px',
})

export const sizes = stylex.defineConsts({
  18: '18px',
  28: '28px',
  32: '32px',
})

export const fontFamilies = stylex.defineConsts({
  mono: 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace',
})

// Dense product type scale.
export const fontSizes = stylex.defineConsts({
  11: '11px',
  12: '12px',
  13: '13px',
  15: '15px',
  18: '18px',
  20: '20px',
  28: '28px',
})
