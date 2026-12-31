import * as stylex from '@stylexjs/stylex'
import {
  amber,
  black,
  fontFamilies,
  fontSizes,
  green,
  lime,
  limeAlpha,
  material,
  neutral,
  orange,
  radii,
  red,
  sizes,
  spaces,
  white,
} from './primitives.stylex'

// Semantic tokens. Each adaptive token is one [light, dark] pair of primitives. The pair drives the system
// default (prefers-color-scheme) and the forced light and dark themes chosen in the account menu.
const DARK = '@media (prefers-color-scheme: dark)'

// Layers from the canvas up.
const BACKGROUND_PAIRS = {
  canvas: [neutral[75], neutral[950]],
  surface: [neutral[25], neutral[900]],
  raised: [neutral[0], neutral[800]],
  inset: [neutral[150], neutral[925]],
  // Hover and quiet fills on a card; dark mode steps up from the card surface so the fill still shows.
  subtle: [neutral[100], neutral[850]],
  selection: [neutral[0], neutral[875]],
  // A barely recessed strip inside a card, such as a table header.
  band: [neutral[100], neutral[915]],
  // A neutral mark drawn on a card, such as a bar behind a breakdown row: darker than the card in light, lighter in dark.
  fill: [neutral[150], neutral[800]],
  // Buttons, text fields and select triggers share one fill, one step above the card surface.
  control: [neutral[0], neutral[850]],
  controlHover: [neutral[100], neutral[800]],
  controlPressed: [neutral[150], neutral[925]],
  // A focused text field sinks.
  controlFocused: [neutral[0], neutral[925]],
  scrim: [black[56], black[56]],
  // Scannable codes stay black on white in both themes.
  code: [neutral[0], neutral[0]],
  // Monochrome site icons keep a contrasting backdrop regardless of the interface theme.
  iconDark: [neutral[800], neutral[800]],
  iconMonochrome: [
    `color-mix(in oklch, ${neutral[200]} 90%, ${neutral[400]})`,
    `color-mix(in oklch, ${neutral[200]} 90%, ${neutral[400]})`,
  ],
} as const
export const background = stylex.defineVars({
  canvas: { default: BACKGROUND_PAIRS.canvas[0], [DARK]: BACKGROUND_PAIRS.canvas[1] },
  surface: { default: BACKGROUND_PAIRS.surface[0], [DARK]: BACKGROUND_PAIRS.surface[1] },
  raised: { default: BACKGROUND_PAIRS.raised[0], [DARK]: BACKGROUND_PAIRS.raised[1] },
  inset: { default: BACKGROUND_PAIRS.inset[0], [DARK]: BACKGROUND_PAIRS.inset[1] },
  subtle: { default: BACKGROUND_PAIRS.subtle[0], [DARK]: BACKGROUND_PAIRS.subtle[1] },
  selection: { default: BACKGROUND_PAIRS.selection[0], [DARK]: BACKGROUND_PAIRS.selection[1] },
  band: { default: BACKGROUND_PAIRS.band[0], [DARK]: BACKGROUND_PAIRS.band[1] },
  fill: { default: BACKGROUND_PAIRS.fill[0], [DARK]: BACKGROUND_PAIRS.fill[1] },
  control: { default: BACKGROUND_PAIRS.control[0], [DARK]: BACKGROUND_PAIRS.control[1] },
  controlHover: { default: BACKGROUND_PAIRS.controlHover[0], [DARK]: BACKGROUND_PAIRS.controlHover[1] },
  controlPressed: { default: BACKGROUND_PAIRS.controlPressed[0], [DARK]: BACKGROUND_PAIRS.controlPressed[1] },
  controlFocused: { default: BACKGROUND_PAIRS.controlFocused[0], [DARK]: BACKGROUND_PAIRS.controlFocused[1] },
  scrim: { default: BACKGROUND_PAIRS.scrim[0], [DARK]: BACKGROUND_PAIRS.scrim[1] },
  code: { default: BACKGROUND_PAIRS.code[0], [DARK]: BACKGROUND_PAIRS.code[1] },
  iconDark: { default: BACKGROUND_PAIRS.iconDark[0], [DARK]: BACKGROUND_PAIRS.iconDark[1] },
  iconMonochrome: { default: BACKGROUND_PAIRS.iconMonochrome[0], [DARK]: BACKGROUND_PAIRS.iconMonochrome[1] },
})

const BORDER_PAIRS = {
  // Lines stay translucent on every layer: light outlines at 8%, dividers at 6%; dark retains 9% and 4%.
  default: [black[8], white[9]],
  subtle: [black[6], white[4]],
  // A grip to drag something by, such as a card's resize corner, sits a step above an outline.
  handle: [black[14], white[14]],
} as const
export const border = stylex.defineVars({
  default: { default: BORDER_PAIRS.default[0], [DARK]: BORDER_PAIRS.default[1] },
  subtle: { default: BORDER_PAIRS.subtle[0], [DARK]: BORDER_PAIRS.subtle[1] },
  handle: { default: BORDER_PAIRS.handle[0], [DARK]: BORDER_PAIRS.handle[1] },
})

const CONTENT_PAIRS = {
  primary: [neutral[800], neutral[100]],
  secondary: [neutral[600], neutral[400]],
  tertiary: [neutral[500], neutral[450]],
  disabled: [neutral[400], neutral[600]],
  placeholder: [neutral[500], neutral[400]],
  iconInkTop: [
    `color-mix(in oklch, ${neutral[450]} 40%, ${neutral[400]})`,
    `color-mix(in oklch, ${neutral[450]} 40%, ${neutral[400]})`,
  ],
  iconInkBottom: [
    `color-mix(in oklch, ${neutral[450]} 75%, ${neutral[400]})`,
    `color-mix(in oklch, ${neutral[450]} 75%, ${neutral[400]})`,
  ],
} as const
export const content = stylex.defineVars({
  primary: { default: CONTENT_PAIRS.primary[0], [DARK]: CONTENT_PAIRS.primary[1] },
  secondary: { default: CONTENT_PAIRS.secondary[0], [DARK]: CONTENT_PAIRS.secondary[1] },
  tertiary: { default: CONTENT_PAIRS.tertiary[0], [DARK]: CONTENT_PAIRS.tertiary[1] },
  disabled: { default: CONTENT_PAIRS.disabled[0], [DARK]: CONTENT_PAIRS.disabled[1] },
  placeholder: { default: CONTENT_PAIRS.placeholder[0], [DARK]: CONTENT_PAIRS.placeholder[1] },
  iconInkTop: { default: CONTENT_PAIRS.iconInkTop[0], [DARK]: CONTENT_PAIRS.iconInkTop[1] },
  iconInkBottom: { default: CONTENT_PAIRS.iconInkBottom[0], [DARK]: CONTENT_PAIRS.iconInkBottom[1] },
})

// Brand lime.
const PRIMARY_PAIRS = {
  base: [lime[450], lime[500]],
  action: [lime[500], material.brandGradientEnd],
  focus: [material.focusLight, material.focusDark],
  highlight: [lime[400], lime[400]],
  subtle: [lime[100], lime[800]],
  text: [lime[750], lime[200]],
  onAction: [lime[950], lime[950]],
  border: [lime[750], lime[500]],
  glow: [`oklch(from ${lime[750]} l c h / 0.14)`, limeAlpha[32]],
  checkTop: [lime[400], lime[450]],
  checkBottom: [lime[450], material.brandGradientEnd],
} as const
export const primary = stylex.defineVars({
  base: { default: PRIMARY_PAIRS.base[0], [DARK]: PRIMARY_PAIRS.base[1] },
  action: { default: PRIMARY_PAIRS.action[0], [DARK]: PRIMARY_PAIRS.action[1] },
  focus: { default: PRIMARY_PAIRS.focus[0], [DARK]: PRIMARY_PAIRS.focus[1] },
  highlight: { default: PRIMARY_PAIRS.highlight[0], [DARK]: PRIMARY_PAIRS.highlight[1] },
  subtle: { default: PRIMARY_PAIRS.subtle[0], [DARK]: PRIMARY_PAIRS.subtle[1] },
  text: { default: PRIMARY_PAIRS.text[0], [DARK]: PRIMARY_PAIRS.text[1] },
  onAction: { default: PRIMARY_PAIRS.onAction[0], [DARK]: PRIMARY_PAIRS.onAction[1] },
  border: { default: PRIMARY_PAIRS.border[0], [DARK]: PRIMARY_PAIRS.border[1] },
  glow: { default: PRIMARY_PAIRS.glow[0], [DARK]: PRIMARY_PAIRS.glow[1] },
  checkTop: { default: PRIMARY_PAIRS.checkTop[0], [DARK]: PRIMARY_PAIRS.checkTop[1] },
  checkBottom: { default: PRIMARY_PAIRS.checkBottom[0], [DARK]: PRIMARY_PAIRS.checkBottom[1] },
})

const STATE_PAIRS = {
  errorText: [red[500], red[400]],
  errorBackground: [red[50], red[950]],
  errorForeground: [red[700], red[200]],
  successBackground: [green[50], green[950]],
  successForeground: [green[700], green[300]],
  warningBackground: [amber[50], amber[950]],
  warningForeground: [amber[800], amber[300]],
} as const
export const state = stylex.defineVars({
  errorText: { default: STATE_PAIRS.errorText[0], [DARK]: STATE_PAIRS.errorText[1] },
  errorBackground: { default: STATE_PAIRS.errorBackground[0], [DARK]: STATE_PAIRS.errorBackground[1] },
  errorForeground: { default: STATE_PAIRS.errorForeground[0], [DARK]: STATE_PAIRS.errorForeground[1] },
  successBackground: { default: STATE_PAIRS.successBackground[0], [DARK]: STATE_PAIRS.successBackground[1] },
  successForeground: { default: STATE_PAIRS.successForeground[0], [DARK]: STATE_PAIRS.successForeground[1] },
  warningBackground: { default: STATE_PAIRS.warningBackground[0], [DARK]: STATE_PAIRS.warningBackground[1] },
  warningForeground: { default: STATE_PAIRS.warningForeground[0], [DARK]: STATE_PAIRS.warningForeground[1] },
})

// Destructive actions.
const DANGER_PAIRS = {
  default: [red[500], red[400]],
  hover: [material.dangerHoverLight, material.dangerHoverDark],
  pressed: [red[600], material.dangerPressedDark],
  foreground: [neutral[0], material.dangerOnDark],
} as const
export const danger = stylex.defineVars({
  default: { default: DANGER_PAIRS.default[0], [DARK]: DANGER_PAIRS.default[1] },
  hover: { default: DANGER_PAIRS.hover[0], [DARK]: DANGER_PAIRS.hover[1] },
  pressed: { default: DANGER_PAIRS.pressed[0], [DARK]: DANGER_PAIRS.pressed[1] },
  foreground: { default: DANGER_PAIRS.foreground[0], [DARK]: DANGER_PAIRS.foreground[1] },
})

// Dropdowns: a quiet surface with a faint vertical lift, a hairline edge and group lines.
const MENU_PAIRS = {
  top: [neutral[0], neutral[850]],
  bottom: [neutral[50], neutral[900]],
  separator: [black[6], white[5.5]],
  highlight: [black[4], white[5.5]],
} as const
export const menu = stylex.defineVars({
  top: { default: MENU_PAIRS.top[0], [DARK]: MENU_PAIRS.top[1] },
  bottom: { default: MENU_PAIRS.bottom[0], [DARK]: MENU_PAIRS.bottom[1] },
  separator: { default: MENU_PAIRS.separator[0], [DARK]: MENU_PAIRS.separator[1] },
  highlight: { default: MENU_PAIRS.highlight[0], [DARK]: MENU_PAIRS.highlight[1] },
})

// Solid banners: a vertical sheen from top to bottom.
const ALERT_PAIRS = {
  warningTop: [orange[600], orange[600]],
  warningBottom: [orange[750], orange[750]],
  errorTop: [red[500], red[600]],
  errorBottom: [red[600], red[700]],
  onSolid: [neutral[0], neutral[100]],
} as const
export const alert = stylex.defineVars({
  warningTop: { default: ALERT_PAIRS.warningTop[0], [DARK]: ALERT_PAIRS.warningTop[1] },
  warningBottom: { default: ALERT_PAIRS.warningBottom[0], [DARK]: ALERT_PAIRS.warningBottom[1] },
  errorTop: { default: ALERT_PAIRS.errorTop[0], [DARK]: ALERT_PAIRS.errorTop[1] },
  errorBottom: { default: ALERT_PAIRS.errorBottom[0], [DARK]: ALERT_PAIRS.errorBottom[1] },
  onSolid: { default: ALERT_PAIRS.onSolid[0], [DARK]: ALERT_PAIRS.onSolid[1] },
})

// Data marks: every chart's lines, bars and dots, in a deep green apart from the brand lime, and the tint
// of a selected stretch.
const CHART_PAIRS = {
  series: [green[700], green[300]],
  seriesHighlight: [
    `color-mix(in oklch, ${green[700]}, ${neutral[0]} 14%)`,
    `color-mix(in oklch, ${green[300]}, ${neutral[0]} 14%)`,
  ],
  seriesVivid: [`oklch(from ${green[700]} l calc(c * 1.3) h)`, `oklch(from ${green[300]} l calc(c * 1.3) h)`],
  seriesGlow: [`oklch(from ${green[700]} l c h / 0.12)`, `oklch(from ${green[300]} l c h / 0.2)`],
  track: [
    `oklch(from ${CONTENT_PAIRS.primary[0]} l c h / 0.05)`,
    `oklch(from ${CONTENT_PAIRS.primary[1]} l c h / 0.05)`,
  ],
} as const
export const chart = stylex.defineVars({
  series: { default: CHART_PAIRS.series[0], [DARK]: CHART_PAIRS.series[1] },
  seriesHighlight: { default: CHART_PAIRS.seriesHighlight[0], [DARK]: CHART_PAIRS.seriesHighlight[1] },
  seriesVivid: { default: CHART_PAIRS.seriesVivid[0], [DARK]: CHART_PAIRS.seriesVivid[1] },
  seriesGlow: { default: CHART_PAIRS.seriesGlow[0], [DARK]: CHART_PAIRS.seriesGlow[1] },
  track: { default: CHART_PAIRS.track[0], [DARK]: CHART_PAIRS.track[1] },
})

// Live analytics stage and smoked glass surfaces.
const LIVE_PAIRS = {
  stage: [material.liveStage, material.liveStage],
  glass: [material.liveGlassSurface, material.liveGlassSurface],
  glassBorder: [black[55], black[55]],
  glassTopEdge: [white[8], white[8]],
  glassBottomEdge: [black[12], black[12]],
  glassSheen: [
    `linear-gradient(160deg, ${white[1.2]} 0%, oklch(1 0 0 / 0) 48%, ${black[2]} 100%)`,
    `linear-gradient(160deg, ${white[1.2]} 0%, oklch(1 0 0 / 0) 48%, ${black[2]} 100%)`,
  ],
  glassShadow: [
    `inset 0 1px 0 ${white[8]}, inset 0 -1px 0 ${black[12]}, 0 2px 4px -2px ${black[22]}, 0 12px 24px -10px ${black[20]}`,
    `inset 0 1px 0 ${white[8]}, inset 0 -1px 0 ${black[12]}, 0 2px 4px -2px ${black[22]}, 0 12px 24px -10px ${black[20]}`,
  ],
  glassControl: [white[9], white[9]],
  glassControlHover: [white[14], white[14]],
  glassControlPressed: [white[7], white[7]],
  glassControlBorder: [black[35], black[35]],
  glassControlShadow: [`inset 0 0 0 1px ${white[6]}`, `inset 0 0 0 1px ${white[6]}`],
  glassRowBorder: [white[3.5], white[3.5]],
  glassDivider: [white[7], white[7]],
  glassDividerStrong: [white[8], white[8]],
  glassTextPrimary: [material.liveGlassTextPrimary, material.liveGlassTextPrimary],
  glassTextControl: [material.liveGlassTextControl, material.liveGlassTextControl],
  glassTextSecondary: [material.liveGlassTextSecondary, material.liveGlassTextSecondary],
  glassTextMuted: [material.liveGlassTextMuted, material.liveGlassTextMuted],
  historySeries: [green[500], green[500]],
  recentSeries: [lime[500], lime[500]],
  zeroStroke: [white[15], white[15]],
  endpointFill: [material.liveGlassEndpoint, material.liveGlassEndpoint],
  endpointShadow: [`0 1px 6px ${black[40]}`, `0 1px 6px ${black[40]}`],
  scrubber: [white[35], white[35]],
  signalSheenTop: [neutral[0], neutral[0]],
  signalSheenBottom: [white[50], white[50]],
  mapHistory: [
    `color-mix(in oklch, ${STATE_PAIRS.successForeground[0]} 70%, ${BACKGROUND_PAIRS.canvas[0]})`,
    `color-mix(in oklch, ${STATE_PAIRS.successForeground[1]} 70%, ${BACKGROUND_PAIRS.canvas[1]})`,
  ],
  linkBar: [
    `color-mix(in oklch, ${PRIMARY_PAIRS.border[0]} 45%, transparent)`,
    `color-mix(in oklch, ${PRIMARY_PAIRS.border[1]} 45%, transparent)`,
  ],
  rowHover: [
    `color-mix(in oklch, ${CONTENT_PAIRS.primary[0]} 4%, transparent)`,
    `color-mix(in oklch, ${CONTENT_PAIRS.primary[1]} 4%, transparent)`,
  ],
  rowActive: [
    `color-mix(in oklch, ${CONTENT_PAIRS.primary[0]} 7%, transparent)`,
    `color-mix(in oklch, ${CONTENT_PAIRS.primary[1]} 7%, transparent)`,
  ],
} as const
export const live = stylex.defineVars({
  stage: { default: LIVE_PAIRS.stage[0], [DARK]: LIVE_PAIRS.stage[1] },
  glass: { default: LIVE_PAIRS.glass[0], [DARK]: LIVE_PAIRS.glass[1] },
  glassBorder: { default: LIVE_PAIRS.glassBorder[0], [DARK]: LIVE_PAIRS.glassBorder[1] },
  glassTopEdge: { default: LIVE_PAIRS.glassTopEdge[0], [DARK]: LIVE_PAIRS.glassTopEdge[1] },
  glassBottomEdge: { default: LIVE_PAIRS.glassBottomEdge[0], [DARK]: LIVE_PAIRS.glassBottomEdge[1] },
  glassSheen: { default: LIVE_PAIRS.glassSheen[0], [DARK]: LIVE_PAIRS.glassSheen[1] },
  glassShadow: { default: LIVE_PAIRS.glassShadow[0], [DARK]: LIVE_PAIRS.glassShadow[1] },
  glassControl: { default: LIVE_PAIRS.glassControl[0], [DARK]: LIVE_PAIRS.glassControl[1] },
  glassControlHover: { default: LIVE_PAIRS.glassControlHover[0], [DARK]: LIVE_PAIRS.glassControlHover[1] },
  glassControlPressed: {
    default: LIVE_PAIRS.glassControlPressed[0],
    [DARK]: LIVE_PAIRS.glassControlPressed[1],
  },
  glassControlBorder: { default: LIVE_PAIRS.glassControlBorder[0], [DARK]: LIVE_PAIRS.glassControlBorder[1] },
  glassControlShadow: { default: LIVE_PAIRS.glassControlShadow[0], [DARK]: LIVE_PAIRS.glassControlShadow[1] },
  glassRowBorder: { default: LIVE_PAIRS.glassRowBorder[0], [DARK]: LIVE_PAIRS.glassRowBorder[1] },
  glassDivider: { default: LIVE_PAIRS.glassDivider[0], [DARK]: LIVE_PAIRS.glassDivider[1] },
  glassDividerStrong: { default: LIVE_PAIRS.glassDividerStrong[0], [DARK]: LIVE_PAIRS.glassDividerStrong[1] },
  glassTextPrimary: { default: LIVE_PAIRS.glassTextPrimary[0], [DARK]: LIVE_PAIRS.glassTextPrimary[1] },
  glassTextControl: { default: LIVE_PAIRS.glassTextControl[0], [DARK]: LIVE_PAIRS.glassTextControl[1] },
  glassTextSecondary: { default: LIVE_PAIRS.glassTextSecondary[0], [DARK]: LIVE_PAIRS.glassTextSecondary[1] },
  glassTextMuted: { default: LIVE_PAIRS.glassTextMuted[0], [DARK]: LIVE_PAIRS.glassTextMuted[1] },
  historySeries: { default: LIVE_PAIRS.historySeries[0], [DARK]: LIVE_PAIRS.historySeries[1] },
  recentSeries: { default: LIVE_PAIRS.recentSeries[0], [DARK]: LIVE_PAIRS.recentSeries[1] },
  zeroStroke: { default: LIVE_PAIRS.zeroStroke[0], [DARK]: LIVE_PAIRS.zeroStroke[1] },
  endpointFill: { default: LIVE_PAIRS.endpointFill[0], [DARK]: LIVE_PAIRS.endpointFill[1] },
  endpointShadow: { default: LIVE_PAIRS.endpointShadow[0], [DARK]: LIVE_PAIRS.endpointShadow[1] },
  scrubber: { default: LIVE_PAIRS.scrubber[0], [DARK]: LIVE_PAIRS.scrubber[1] },
  signalSheenTop: { default: LIVE_PAIRS.signalSheenTop[0], [DARK]: LIVE_PAIRS.signalSheenTop[1] },
  signalSheenBottom: { default: LIVE_PAIRS.signalSheenBottom[0], [DARK]: LIVE_PAIRS.signalSheenBottom[1] },
  mapHistory: { default: LIVE_PAIRS.mapHistory[0], [DARK]: LIVE_PAIRS.mapHistory[1] },
  linkBar: { default: LIVE_PAIRS.linkBar[0], [DARK]: LIVE_PAIRS.linkBar[1] },
  rowHover: { default: LIVE_PAIRS.rowHover[0], [DARK]: LIVE_PAIRS.rowHover[1] },
  rowActive: { default: LIVE_PAIRS.rowActive[0], [DARK]: LIVE_PAIRS.rowActive[1] },
})

// Composite shadows from the library effects. Floating layers keep a lit top edge and a 30% black drop in dark mode.
const EFFECT_PAIRS = {
  // Secondary buttons, text fields and select triggers: a 1px border, a lit top edge and a short drop.
  control: [
    `inset 0 0 0 1px ${black[10]}, inset 0 1px 1px ${white[55]}, inset 0 -1px 1px ${black[4]}, 0 1px 2px ${black[6]}`,
    `inset 0 0 0 1px ${neutral[700]}, inset 0 1px 1px ${white[9]}, 0 1px 2px ${black[30]}`,
  ],
  controlPressed: [
    `inset 0 0 0 1px ${black[10]}, inset 0 1px 1px ${white[55]}, inset 0 -1px 1px ${black[4]}`,
    `inset 0 0 0 1px ${neutral[700]}`,
  ],
  // A focused text field swaps its border for a 2px brand border.
  controlFocus: [`inset 0 0 0 2px ${lime[750]}`, `inset 0 0 0 2px ${lime[500]}`],
  // Filled buttons: their fill is the edge, so dark mode drops the border.
  solid: [
    `inset 0 0 0 1px ${black[10]}, inset 0 1px 1px ${white[55]}, inset 0 -1px 1px ${black[4]}, 0 1px 2px ${black[6]}`,
    'none',
  ],
  solidPressed: [
    `inset 0 0 0 1px ${black[10]}, inset 0 1px 1px ${white[55]}, inset 0 -1px 1px ${black[4]}`,
    'none',
  ],
  checkbox: [
    `inset 0 0 0 1px ${black[14]}, inset 0 1px 1px ${white[55]}, inset 0 -1px 1px ${black[4]}, 0 2px 3px ${black[6]}`,
    `inset 0 0 0 1px ${neutral[700]}, inset 0 1px 1px ${white[14]}, inset 0 -1px 1px ${black[16]}, 0 2px 3px ${black[32]}`,
  ],
  checkboxChecked: [
    `inset 0 0 0 1px ${lime[400]}, 0 0 8px ${limeAlpha[14]}, inset 0 1px 1px ${white[14]}, inset 0 -1px 1px ${black[16]}, 0 2px 3px ${black[6]}`,
    `inset 0 0 0 1px ${lime[400]}, 0 0 8px ${limeAlpha[32]}, inset 0 1px 1px ${white[14]}, inset 0 -1px 1px ${black[16]}, 0 2px 3px ${black[32]}`,
  ],
  floating: [
    `0 0 0 1px ${black[6]}, 0 8px 24px ${black[8]}`,
    `inset 0 0 0 1px ${white[7]}, inset 0 1px 0 ${white[9]}, 0 8px 24px ${black[30]}`,
  ],
  // Chips that open a floating layer: its edge and lit top, with a lift short enough for a line of text.
  chip: [
    `0 0 0 1px ${black[6]}, 0 1px 2px ${black[6]}`,
    `inset 0 0 0 1px ${white[7]}, inset 0 1px 0 ${white[9]}, 0 1px 2px ${black[30]}`,
  ],
  chipPressed: [`0 0 0 1px ${black[6]}`, `inset 0 0 0 1px ${white[7]}, inset 0 1px 0 ${white[9]}`],
  raised: [
    `0 0 0 1px ${black[6]}, 0 1px 2px ${black[6]}, 0 3px 6px ${black[4]}`,
    `0 0 0 1px ${white[9]}, inset 0 1px 0 ${white[4]}, 0 3px 10px ${black[30]}`,
  ],
  // Selected list items: an inner hairline with a brighter top edge, an outer dark ring and a short drop.
  selected: [
    `0 0 0 1px ${black[6]}, 0 1px 2px ${black[6]}`,
    `inset 0 0 0 1px ${white[4]}, inset 0 1px 0 ${white[7]}, 0 0 0 1px ${black[12]}, 0 1px 3px ${black[30]}`,
  ],
  banner: [
    `inset 0 1px 0 ${white[14]}, 0 2px 6px ${black[8]}`,
    `inset 0 1px 0 ${white[14]}, 0 3px 10px ${black[30]}`,
  ],
  // Dialogs and the save bar draw their edge as a border, so the overlay is only the drop.
  overlay: [`0 16px 32px ${black[8]}`, `0 16px 32px ${black[30]}`],
  barSheen: [`inset 0 1px 0 ${white[28]}`, `inset 0 1px 0 ${white[28]}`],
  iconMark: [
    `drop-shadow(0 -0.5px 0 ${white[55]}) drop-shadow(0 2px 2px ${black[16]})`,
    `drop-shadow(0 -0.5px 0 ${white[55]}) drop-shadow(0 2px 2px ${black[16]})`,
  ],
  iconDarkTile: [
    `inset 0 0 0 0.65px oklch(from ${neutral[0]} l c h / 0.12), inset 0 0.5px 0 oklch(from ${neutral[0]} l c h / 0.22)`,
    `inset 0 0 0 0.65px oklch(from ${neutral[0]} l c h / 0.12), inset 0 0.5px 0 oklch(from ${neutral[0]} l c h / 0.22)`,
  ],
  iconNeutralTile: [
    `inset 0 0 0 0.65px ${black[14]}, inset 0 0.5px 0 ${white[55]}`,
    `inset 0 0 0 0.65px ${black[14]}, inset 0 0.5px 0 ${white[55]}`,
  ],
  iconNeutralMark: [
    `drop-shadow(0 -0.5px 0 ${black[10]}) drop-shadow(0 0.5px 0 ${white[55]})`,
    `drop-shadow(0 -0.5px 0 ${black[10]}) drop-shadow(0 0.5px 0 ${white[55]})`,
  ],
} as const
export const effect = stylex.defineVars({
  control: { default: EFFECT_PAIRS.control[0], [DARK]: EFFECT_PAIRS.control[1] },
  controlPressed: { default: EFFECT_PAIRS.controlPressed[0], [DARK]: EFFECT_PAIRS.controlPressed[1] },
  controlFocus: { default: EFFECT_PAIRS.controlFocus[0], [DARK]: EFFECT_PAIRS.controlFocus[1] },
  solid: { default: EFFECT_PAIRS.solid[0], [DARK]: EFFECT_PAIRS.solid[1] },
  solidPressed: { default: EFFECT_PAIRS.solidPressed[0], [DARK]: EFFECT_PAIRS.solidPressed[1] },
  checkbox: { default: EFFECT_PAIRS.checkbox[0], [DARK]: EFFECT_PAIRS.checkbox[1] },
  checkboxChecked: { default: EFFECT_PAIRS.checkboxChecked[0], [DARK]: EFFECT_PAIRS.checkboxChecked[1] },
  floating: { default: EFFECT_PAIRS.floating[0], [DARK]: EFFECT_PAIRS.floating[1] },
  chip: { default: EFFECT_PAIRS.chip[0], [DARK]: EFFECT_PAIRS.chip[1] },
  chipPressed: { default: EFFECT_PAIRS.chipPressed[0], [DARK]: EFFECT_PAIRS.chipPressed[1] },
  raised: { default: EFFECT_PAIRS.raised[0], [DARK]: EFFECT_PAIRS.raised[1] },
  selected: { default: EFFECT_PAIRS.selected[0], [DARK]: EFFECT_PAIRS.selected[1] },
  banner: { default: EFFECT_PAIRS.banner[0], [DARK]: EFFECT_PAIRS.banner[1] },
  overlay: { default: EFFECT_PAIRS.overlay[0], [DARK]: EFFECT_PAIRS.overlay[1] },
  barSheen: { default: EFFECT_PAIRS.barSheen[0], [DARK]: EFFECT_PAIRS.barSheen[1] },
  iconMark: { default: EFFECT_PAIRS.iconMark[0], [DARK]: EFFECT_PAIRS.iconMark[1] },
  iconDarkTile: { default: EFFECT_PAIRS.iconDarkTile[0], [DARK]: EFFECT_PAIRS.iconDarkTile[1] },
  iconNeutralTile: { default: EFFECT_PAIRS.iconNeutralTile[0], [DARK]: EFFECT_PAIRS.iconNeutralTile[1] },
  iconNeutralMark: { default: EFFECT_PAIRS.iconNeutralMark[0], [DARK]: EFFECT_PAIRS.iconNeutralMark[1] },
})

const backgroundLight = stylex.createTheme(background, {
  canvas: BACKGROUND_PAIRS.canvas[0],
  surface: BACKGROUND_PAIRS.surface[0],
  raised: BACKGROUND_PAIRS.raised[0],
  inset: BACKGROUND_PAIRS.inset[0],
  subtle: BACKGROUND_PAIRS.subtle[0],
  selection: BACKGROUND_PAIRS.selection[0],
  band: BACKGROUND_PAIRS.band[0],
  fill: BACKGROUND_PAIRS.fill[0],
  control: BACKGROUND_PAIRS.control[0],
  controlHover: BACKGROUND_PAIRS.controlHover[0],
  controlPressed: BACKGROUND_PAIRS.controlPressed[0],
  controlFocused: BACKGROUND_PAIRS.controlFocused[0],
  scrim: BACKGROUND_PAIRS.scrim[0],
  code: BACKGROUND_PAIRS.code[0],
  iconDark: BACKGROUND_PAIRS.iconDark[0],
  iconMonochrome: BACKGROUND_PAIRS.iconMonochrome[0],
})
const borderLight = stylex.createTheme(border, {
  default: BORDER_PAIRS.default[0],
  subtle: BORDER_PAIRS.subtle[0],
  handle: BORDER_PAIRS.handle[0],
})
const contentLight = stylex.createTheme(content, {
  primary: CONTENT_PAIRS.primary[0],
  secondary: CONTENT_PAIRS.secondary[0],
  tertiary: CONTENT_PAIRS.tertiary[0],
  disabled: CONTENT_PAIRS.disabled[0],
  placeholder: CONTENT_PAIRS.placeholder[0],
  iconInkTop: CONTENT_PAIRS.iconInkTop[0],
  iconInkBottom: CONTENT_PAIRS.iconInkBottom[0],
})
const primaryLight = stylex.createTheme(primary, {
  base: PRIMARY_PAIRS.base[0],
  action: PRIMARY_PAIRS.action[0],
  focus: PRIMARY_PAIRS.focus[0],
  highlight: PRIMARY_PAIRS.highlight[0],
  subtle: PRIMARY_PAIRS.subtle[0],
  text: PRIMARY_PAIRS.text[0],
  onAction: PRIMARY_PAIRS.onAction[0],
  border: PRIMARY_PAIRS.border[0],
  glow: PRIMARY_PAIRS.glow[0],
  checkTop: PRIMARY_PAIRS.checkTop[0],
  checkBottom: PRIMARY_PAIRS.checkBottom[0],
})
const stateLight = stylex.createTheme(state, {
  errorText: STATE_PAIRS.errorText[0],
  errorBackground: STATE_PAIRS.errorBackground[0],
  errorForeground: STATE_PAIRS.errorForeground[0],
  successBackground: STATE_PAIRS.successBackground[0],
  successForeground: STATE_PAIRS.successForeground[0],
  warningBackground: STATE_PAIRS.warningBackground[0],
  warningForeground: STATE_PAIRS.warningForeground[0],
})
const dangerLight = stylex.createTheme(danger, {
  default: DANGER_PAIRS.default[0],
  hover: DANGER_PAIRS.hover[0],
  pressed: DANGER_PAIRS.pressed[0],
  foreground: DANGER_PAIRS.foreground[0],
})
const menuLight = stylex.createTheme(menu, {
  top: MENU_PAIRS.top[0],
  bottom: MENU_PAIRS.bottom[0],
  separator: MENU_PAIRS.separator[0],
  highlight: MENU_PAIRS.highlight[0],
})
const alertLight = stylex.createTheme(alert, {
  warningTop: ALERT_PAIRS.warningTop[0],
  warningBottom: ALERT_PAIRS.warningBottom[0],
  errorTop: ALERT_PAIRS.errorTop[0],
  errorBottom: ALERT_PAIRS.errorBottom[0],
  onSolid: ALERT_PAIRS.onSolid[0],
})
const chartLight = stylex.createTheme(chart, {
  series: CHART_PAIRS.series[0],
  seriesHighlight: CHART_PAIRS.seriesHighlight[0],
  seriesVivid: CHART_PAIRS.seriesVivid[0],
  seriesGlow: CHART_PAIRS.seriesGlow[0],
  track: CHART_PAIRS.track[0],
})
const liveLight = stylex.createTheme(live, {
  stage: LIVE_PAIRS.stage[0],
  glass: LIVE_PAIRS.glass[0],
  glassBorder: LIVE_PAIRS.glassBorder[0],
  glassTopEdge: LIVE_PAIRS.glassTopEdge[0],
  glassBottomEdge: LIVE_PAIRS.glassBottomEdge[0],
  glassSheen: LIVE_PAIRS.glassSheen[0],
  glassShadow: LIVE_PAIRS.glassShadow[0],
  glassControl: LIVE_PAIRS.glassControl[0],
  glassControlHover: LIVE_PAIRS.glassControlHover[0],
  glassControlPressed: LIVE_PAIRS.glassControlPressed[0],
  glassControlBorder: LIVE_PAIRS.glassControlBorder[0],
  glassControlShadow: LIVE_PAIRS.glassControlShadow[0],
  glassRowBorder: LIVE_PAIRS.glassRowBorder[0],
  glassDivider: LIVE_PAIRS.glassDivider[0],
  glassDividerStrong: LIVE_PAIRS.glassDividerStrong[0],
  glassTextPrimary: LIVE_PAIRS.glassTextPrimary[0],
  glassTextControl: LIVE_PAIRS.glassTextControl[0],
  glassTextSecondary: LIVE_PAIRS.glassTextSecondary[0],
  glassTextMuted: LIVE_PAIRS.glassTextMuted[0],
  historySeries: LIVE_PAIRS.historySeries[0],
  recentSeries: LIVE_PAIRS.recentSeries[0],
  zeroStroke: LIVE_PAIRS.zeroStroke[0],
  endpointFill: LIVE_PAIRS.endpointFill[0],
  endpointShadow: LIVE_PAIRS.endpointShadow[0],
  scrubber: LIVE_PAIRS.scrubber[0],
  signalSheenTop: LIVE_PAIRS.signalSheenTop[0],
  signalSheenBottom: LIVE_PAIRS.signalSheenBottom[0],
  mapHistory: LIVE_PAIRS.mapHistory[0],
  linkBar: LIVE_PAIRS.linkBar[0],
  rowHover: LIVE_PAIRS.rowHover[0],
  rowActive: LIVE_PAIRS.rowActive[0],
})
const effectLight = stylex.createTheme(effect, {
  control: EFFECT_PAIRS.control[0],
  controlPressed: EFFECT_PAIRS.controlPressed[0],
  controlFocus: EFFECT_PAIRS.controlFocus[0],
  solid: EFFECT_PAIRS.solid[0],
  solidPressed: EFFECT_PAIRS.solidPressed[0],
  checkbox: EFFECT_PAIRS.checkbox[0],
  checkboxChecked: EFFECT_PAIRS.checkboxChecked[0],
  floating: EFFECT_PAIRS.floating[0],
  chip: EFFECT_PAIRS.chip[0],
  chipPressed: EFFECT_PAIRS.chipPressed[0],
  raised: EFFECT_PAIRS.raised[0],
  selected: EFFECT_PAIRS.selected[0],
  banner: EFFECT_PAIRS.banner[0],
  overlay: EFFECT_PAIRS.overlay[0],
  barSheen: EFFECT_PAIRS.barSheen[0],
  iconMark: EFFECT_PAIRS.iconMark[0],
  iconDarkTile: EFFECT_PAIRS.iconDarkTile[0],
  iconNeutralTile: EFFECT_PAIRS.iconNeutralTile[0],
  iconNeutralMark: EFFECT_PAIRS.iconNeutralMark[0],
})

const backgroundDark = stylex.createTheme(background, {
  canvas: BACKGROUND_PAIRS.canvas[1],
  surface: BACKGROUND_PAIRS.surface[1],
  raised: BACKGROUND_PAIRS.raised[1],
  inset: BACKGROUND_PAIRS.inset[1],
  subtle: BACKGROUND_PAIRS.subtle[1],
  selection: BACKGROUND_PAIRS.selection[1],
  band: BACKGROUND_PAIRS.band[1],
  fill: BACKGROUND_PAIRS.fill[1],
  control: BACKGROUND_PAIRS.control[1],
  controlHover: BACKGROUND_PAIRS.controlHover[1],
  controlPressed: BACKGROUND_PAIRS.controlPressed[1],
  controlFocused: BACKGROUND_PAIRS.controlFocused[1],
  scrim: BACKGROUND_PAIRS.scrim[1],
  code: BACKGROUND_PAIRS.code[1],
  iconDark: BACKGROUND_PAIRS.iconDark[1],
  iconMonochrome: BACKGROUND_PAIRS.iconMonochrome[1],
})
const borderDark = stylex.createTheme(border, {
  default: BORDER_PAIRS.default[1],
  subtle: BORDER_PAIRS.subtle[1],
  handle: BORDER_PAIRS.handle[1],
})
const contentDark = stylex.createTheme(content, {
  primary: CONTENT_PAIRS.primary[1],
  secondary: CONTENT_PAIRS.secondary[1],
  tertiary: CONTENT_PAIRS.tertiary[1],
  disabled: CONTENT_PAIRS.disabled[1],
  placeholder: CONTENT_PAIRS.placeholder[1],
  iconInkTop: CONTENT_PAIRS.iconInkTop[1],
  iconInkBottom: CONTENT_PAIRS.iconInkBottom[1],
})
const primaryDark = stylex.createTheme(primary, {
  base: PRIMARY_PAIRS.base[1],
  action: PRIMARY_PAIRS.action[1],
  focus: PRIMARY_PAIRS.focus[1],
  highlight: PRIMARY_PAIRS.highlight[1],
  subtle: PRIMARY_PAIRS.subtle[1],
  text: PRIMARY_PAIRS.text[1],
  onAction: PRIMARY_PAIRS.onAction[1],
  border: PRIMARY_PAIRS.border[1],
  glow: PRIMARY_PAIRS.glow[1],
  checkTop: PRIMARY_PAIRS.checkTop[1],
  checkBottom: PRIMARY_PAIRS.checkBottom[1],
})
const stateDark = stylex.createTheme(state, {
  errorText: STATE_PAIRS.errorText[1],
  errorBackground: STATE_PAIRS.errorBackground[1],
  errorForeground: STATE_PAIRS.errorForeground[1],
  successBackground: STATE_PAIRS.successBackground[1],
  successForeground: STATE_PAIRS.successForeground[1],
  warningBackground: STATE_PAIRS.warningBackground[1],
  warningForeground: STATE_PAIRS.warningForeground[1],
})
const dangerDark = stylex.createTheme(danger, {
  default: DANGER_PAIRS.default[1],
  hover: DANGER_PAIRS.hover[1],
  pressed: DANGER_PAIRS.pressed[1],
  foreground: DANGER_PAIRS.foreground[1],
})
const menuDark = stylex.createTheme(menu, {
  top: MENU_PAIRS.top[1],
  bottom: MENU_PAIRS.bottom[1],
  separator: MENU_PAIRS.separator[1],
  highlight: MENU_PAIRS.highlight[1],
})
const alertDark = stylex.createTheme(alert, {
  warningTop: ALERT_PAIRS.warningTop[1],
  warningBottom: ALERT_PAIRS.warningBottom[1],
  errorTop: ALERT_PAIRS.errorTop[1],
  errorBottom: ALERT_PAIRS.errorBottom[1],
  onSolid: ALERT_PAIRS.onSolid[1],
})
const chartDark = stylex.createTheme(chart, {
  series: CHART_PAIRS.series[1],
  seriesHighlight: CHART_PAIRS.seriesHighlight[1],
  seriesVivid: CHART_PAIRS.seriesVivid[1],
  seriesGlow: CHART_PAIRS.seriesGlow[1],
  track: CHART_PAIRS.track[1],
})
const liveDark = stylex.createTheme(live, {
  stage: LIVE_PAIRS.stage[1],
  glass: LIVE_PAIRS.glass[1],
  glassBorder: LIVE_PAIRS.glassBorder[1],
  glassTopEdge: LIVE_PAIRS.glassTopEdge[1],
  glassBottomEdge: LIVE_PAIRS.glassBottomEdge[1],
  glassSheen: LIVE_PAIRS.glassSheen[1],
  glassShadow: LIVE_PAIRS.glassShadow[1],
  glassControl: LIVE_PAIRS.glassControl[1],
  glassControlHover: LIVE_PAIRS.glassControlHover[1],
  glassControlPressed: LIVE_PAIRS.glassControlPressed[1],
  glassControlBorder: LIVE_PAIRS.glassControlBorder[1],
  glassControlShadow: LIVE_PAIRS.glassControlShadow[1],
  glassRowBorder: LIVE_PAIRS.glassRowBorder[1],
  glassDivider: LIVE_PAIRS.glassDivider[1],
  glassDividerStrong: LIVE_PAIRS.glassDividerStrong[1],
  glassTextPrimary: LIVE_PAIRS.glassTextPrimary[1],
  glassTextControl: LIVE_PAIRS.glassTextControl[1],
  glassTextSecondary: LIVE_PAIRS.glassTextSecondary[1],
  glassTextMuted: LIVE_PAIRS.glassTextMuted[1],
  historySeries: LIVE_PAIRS.historySeries[1],
  recentSeries: LIVE_PAIRS.recentSeries[1],
  zeroStroke: LIVE_PAIRS.zeroStroke[1],
  endpointFill: LIVE_PAIRS.endpointFill[1],
  endpointShadow: LIVE_PAIRS.endpointShadow[1],
  scrubber: LIVE_PAIRS.scrubber[1],
  signalSheenTop: LIVE_PAIRS.signalSheenTop[1],
  signalSheenBottom: LIVE_PAIRS.signalSheenBottom[1],
  mapHistory: LIVE_PAIRS.mapHistory[1],
  linkBar: LIVE_PAIRS.linkBar[1],
  rowHover: LIVE_PAIRS.rowHover[1],
  rowActive: LIVE_PAIRS.rowActive[1],
})
const effectDark = stylex.createTheme(effect, {
  control: EFFECT_PAIRS.control[1],
  controlPressed: EFFECT_PAIRS.controlPressed[1],
  controlFocus: EFFECT_PAIRS.controlFocus[1],
  solid: EFFECT_PAIRS.solid[1],
  solidPressed: EFFECT_PAIRS.solidPressed[1],
  checkbox: EFFECT_PAIRS.checkbox[1],
  checkboxChecked: EFFECT_PAIRS.checkboxChecked[1],
  floating: EFFECT_PAIRS.floating[1],
  chip: EFFECT_PAIRS.chip[1],
  chipPressed: EFFECT_PAIRS.chipPressed[1],
  raised: EFFECT_PAIRS.raised[1],
  selected: EFFECT_PAIRS.selected[1],
  banner: EFFECT_PAIRS.banner[1],
  overlay: EFFECT_PAIRS.overlay[1],
  barSheen: EFFECT_PAIRS.barSheen[1],
  iconMark: EFFECT_PAIRS.iconMark[1],
  iconDarkTile: EFFECT_PAIRS.iconDarkTile[1],
  iconNeutralTile: EFFECT_PAIRS.iconNeutralTile[1],
  iconNeutralMark: EFFECT_PAIRS.iconNeutralMark[1],
})

// Applied to <html> when a theme is chosen explicitly; otherwise the system setting decides.
export const themes = {
  light: [
    backgroundLight,
    borderLight,
    contentLight,
    primaryLight,
    stateLight,
    dangerLight,
    menuLight,
    alertLight,
    chartLight,
    liveLight,
    effectLight,
  ],
  dark: [
    backgroundDark,
    borderDark,
    contentDark,
    primaryDark,
    stateDark,
    dangerDark,
    menuDark,
    alertDark,
    chartDark,
    liveDark,
    effectDark,
  ],
}

export const radius = stylex.defineVars({
  xs: radii[4],
  sm: radii[6],
  md: radii[8],
  lg: radii[12],
  full: radii.full,
})

// Dense product scale: 13px body, 12px meta.
export const text = stylex.defineVars({
  xs: fontSizes[11],
  sm: fontSizes[12],
  md: fontSizes[13],
  lg: fontSizes[15],
  xl: fontSizes[18],
  xxl: fontSizes[20],
  display: fontSizes[28],
})

export const space = stylex.defineVars({
  xs: spaces[4],
  sm: spaces[8],
  md: spaces[12],
  lg: spaces[16],
  xl: spaces[24],
  xxl: spaces[32],
})

// Control metrics shared by buttons, text fields and select triggers so they line up side by side.
// Icons inside controls are 18px at every size.
export const control = stylex.defineVars({
  height: sizes[32],
  heightSm: sizes[28],
  paddingInline: spaces[12],
  paddingInlineSm: spaces[8],
  gap: spaces[6],
  gapSm: spaces[4],
  iconSize: sizes[18],
})

export const font = stylex.defineVars({
  mono: fontFamilies.mono,
})
