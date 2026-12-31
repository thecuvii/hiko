import * as stylex from '@stylexjs/stylex'
import { live } from '@/styles/tokens.stylex'

const glassGrain =
  'url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27160%27%20height=%27160%27%20viewBox=%270%200%20160%20160%27%3E%3Cfilter%20id=%27grain%27%20x=%270%27%20y=%270%27%20width=%27100%25%27%20height=%27100%25%27%3E%3CfeTurbulence%20type=%27fractalNoise%27%20baseFrequency=%27.9%27%20numOctaves=%272%27%20stitchTiles=%27stitch%27%20seed=%277%27/%3E%3CfeColorMatrix%20type=%27saturate%27%20values=%270%27/%3E%3CfeComponentTransfer%3E%3CfeFuncA%20type=%27linear%27%20slope=%27.06%27/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect%20width=%27160%27%20height=%27160%27%20filter=%27url(%23grain)%27/%3E%3C/svg%3E")'

const smokedGlassMaterial = {
  backgroundColor: live.glass,
  // Fine static grain and restrained plane lighting sit behind content.
  backgroundImage: `${glassGrain}, ${live.glassSheen}`,
  backgroundSize: '160px 160px, 100% 100%',
  backgroundRepeat: 'repeat, no-repeat',
  backgroundClip: 'padding-box',
  backdropFilter: 'blur(20px) saturate(1.05)',
} as const

// Local smoked glass keeps the map's lime marks distinct.
export const liveAnalyticsWidgetStyles = stylex.create({
  surface: {
    ...smokedGlassMaterial,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: live.glassBorder,
    borderRadius: 28,
    // Directional light and soft contact shadows keep the edge from becoming a heavy rim.
    boxShadow: live.glassShadow,
    color: live.glassTextPrimary,
  },
  material: { ...smokedGlassMaterial },
  arcBorder: { stroke: live.glassBorder },
  arcTopEdge: { fill: live.glassTopEdge },
  arcBottomEdge: { fill: live.glassBottomEdge },
  inset: {
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderRadius: 12,
    boxShadow: 'none',
  },
  control: {
    boxSizing: 'border-box',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: live.glassControlBorder,
    borderRadius: 999,
    backgroundColor: {
      default: live.glassControl,
      ':hover:not(:disabled)': live.glassControlHover,
      ':active:not(:disabled)': live.glassControlPressed,
      ':is([data-popup-open])': live.glassControlHover,
    },
    backgroundImage: 'none',
    boxShadow: {
      default: live.glassControlShadow,
      ':active:not(:disabled)': live.glassControlShadow,
    },
    color: live.glassTextControl,
    transitionProperty: 'background-color, color',
    transitionDuration: { default: '120ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    transitionTimingFunction: 'ease-out',
  },
  row: {
    borderTopWidth: { default: 1, ':first-child': 0 },
    borderTopStyle: 'solid',
    borderTopColor: live.glassRowBorder,
    borderRadius: 16,
    backgroundColor: {
      default: 'transparent',
      ':hover': live.glassControl,
      ':focus-visible': live.glassControl,
    },
    transitionProperty: 'background-color',
    transitionDuration: { default: '120ms', '@media (prefers-reduced-motion: reduce)': '0s' },
    transitionTimingFunction: 'ease-out',
  },
  primaryText: { color: live.glassTextPrimary },
  secondaryText: { color: live.glassTextSecondary },
  mutedText: { color: live.glassTextMuted },
})
