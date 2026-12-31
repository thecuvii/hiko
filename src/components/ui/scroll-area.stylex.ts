import * as stylex from '@stylexjs/stylex'

// How far a ScrollArea's top fade reaches at most. Content leaves at the top under whatever heads the region,
// so it stays short; a region whose top runs through open space above its content can lengthen it.
export const scrollArea = stylex.defineVars({ fadeStart: '16px' })
