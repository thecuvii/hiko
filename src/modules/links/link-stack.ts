// Where a sheet of the composer's stack sits: in front, peeking behind it, leaving or arriving at the back.
export type LinkStackPose = 'front' | 'mid' | 'back' | 'exit' | 'arrive'

// The stack's geometry. Sheets behind the front one peek above its top edge and lift to show their header.
export const linkStack = {
  perspective: 1000,
  midDepth: 100,
  backDepth: 220,
  midRestTop: -10,
  midOpenTop: -46,
  backRestTop: -20,
  backOpenTop: -58,
  // The band above the middle sheet that belongs to the sheet behind it.
  backHit: 32,
  // Neither edge of a peek reacts, so a pointer passing the dialog's corners does not lift a sheet.
  inset: 16,
  // A banner stack: open 350ms, close 250ms, smooth-out, 60px fall, 0.97 scale, 2px blur.
  ease: [0.22, 1, 0.36, 1],
  open: 0.35,
  close: 0.25,
} as const
