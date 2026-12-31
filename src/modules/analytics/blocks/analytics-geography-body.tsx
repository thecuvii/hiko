import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { DashboardShift } from '@/components/layout/dashboard-shift'
import { dashboardTiers } from '@/components/layout/dashboard-tiers.stylex'
import { ScrollArea } from '@/components/ui/scroll-area'
import { scrollArea } from '@/components/ui/scroll-area.stylex'
import { space } from '@/styles/tokens.stylex'

// Below this width the map beside the countries would fall under half its own width, so it moves above them.
const NARROW = '@container (max-width: 640px)'
// Rows over columns, beside or above. Beside, the countries never take more than half the row, so in a short
// card the map keeps room however narrow it is.
const SIDE = 'minmax(0, 1fr) / minmax(0, 3fr) minmax(min(260px, 50%), 2fr)'
const STACKED = 'auto minmax(0, 1fr) / minmax(0, 1fr)'
// Above the countries the map stops short of crowding them out, and in a dashboard card's body leaves them at
// least three rows and the gap above them: 118px are those rows of 30px with their 2px gaps, the body's 16px
// padding above and the rows' 8px below. Outside a dashboard card the height falls back to the viewport's,
// which leaves the map its full width.
const ABOVE = `min(440px, max(160px, calc((100cqh - 118px - ${space.xl}) * 2.05)))`

// The map beside the countries, or above them in a narrow card; the size decides, never the data. A short
// dashboard card keeps them side by side unless it is also compact, as above the countries the map shrinks to
// leave them three rows, while beside them it has the card's height; crossing either tier moves each to its
// new place. Side by side they center on each other; stacked they start at the top. The map takes three
// fifths of the row at the land's own shape, so it stays the larger part as the card widens, and the countries
// the rest, never narrower than their names need while the row allows; above them it is centered. In a box
// that limits its height, such as a dashboard card's body that holds still, it fills the box and the countries scroll on their own when they run past it, so the map stays
// in view; elsewhere it takes its content's height. The map's slot is held while it loads. The countries carry
// the numbers, so the map is hidden from assistive technology.
export function AnalyticsGeographyBody({
  map,
  children,
  ...props
}: ComponentProps<'div'> & { map?: ReactNode }) {
  return (
    <div {...props} {...stylex.props(styles.frame)}>
      <div {...stylex.props(styles.body)}>
        <DashboardShift as="div" aria-hidden="true" xstyle={styles.map}>
          {map}
        </DashboardShift>
        <DashboardShift as="div" xstyle={styles.countries}>
          <ScrollArea contentXstyle={styles.rows}>{children}</ScrollArea>
        </DashboardShift>
      </div>
    </div>
  )
}

const styles = stylex.create({
  frame: {
    containerType: 'inline-size',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    minWidth: 0,
    minHeight: 0,
  },
  body: {
    display: 'grid',
    // The countries' row takes what is left, which is their own height unless a dashboard card's body limits it.
    gridTemplate: {
      default: SIDE,
      [NARROW]: {
        default: STACKED,
        [dashboardTiers.short]: { default: SIDE, [dashboardTiers.compact]: STACKED },
      },
    },
    gap: space.xl,
    flexGrow: 1,
    minHeight: 0,
  },
  map: {
    // The box a reading of the map, such as a hovered country's clicks, is placed in.
    position: 'relative',
    display: 'grid',
    // One cell of exactly the slot's size, so the canvas fills it rather than keeping its drawing's shape.
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: 'minmax(0, 1fr)',
    // Beside the countries it sits at the middle of their rows; above them its row is its own height, so
    // centering changes nothing there. Only a capped map, above the countries, leaves room to center across.
    alignSelf: 'center',
    justifySelf: 'center',
    width: '100%',
    minWidth: 0,
    // The land's own width to height on the map, so the land meets the slot's edges and lines up with the
    // card's.
    aspectRatio: '2.05',
    maxWidth: {
      default: null,
      [NARROW]: {
        default: ABOVE,
        [dashboardTiers.short]: { default: 'none', [dashboardTiers.compact]: ABOVE },
      },
    },
  },
  // The countries' region runs out through the gap above them and the card's 16px padding at its end and bottom,
  // so rows scroll up to the map's edge, out at the card's bottom, and the scrollbar hugs the card's side; their
  // own padding puts the rows back where they stood, closer to the bottom than the card's padding, as the last
  // row is often Other without a bar. Rows fade over the whole gap and on into themselves, so one leaving under
  // the map never shows as a sharp strip.
  countries: {
    display: 'grid',
    gridTemplateRows: 'minmax(0, 1fr)',
    minWidth: 0,
    minHeight: 0,
    [scrollArea.fadeStart]: space.xxl,
    marginTop: {
      default: `calc(-1 * ${space.lg})`,
      [NARROW]: {
        default: `calc(-1 * ${space.xl})`,
        [dashboardTiers.short]: {
          default: `calc(-1 * ${space.lg})`,
          [dashboardTiers.compact]: `calc(-1 * ${space.xl})`,
        },
      },
    },
    marginInlineEnd: -16,
    marginBottom: -16,
  },
  // Beside the map the rows gather at its middle while they fit, and above it they start at the top.
  rows: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: {
      default: 'center',
      [NARROW]: {
        default: 'flex-start',
        [dashboardTiers.short]: { default: 'center', [dashboardTiers.compact]: 'flex-start' },
      },
    },
    paddingTop: {
      default: space.lg,
      [NARROW]: {
        default: space.xl,
        [dashboardTiers.short]: { default: space.lg, [dashboardTiers.compact]: space.xl },
      },
    },
    paddingInlineEnd: 16,
    paddingBottom: space.sm,
    boxSizing: 'border-box',
  },
})
