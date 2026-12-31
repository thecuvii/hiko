# Dashboard widgets

A widget is one card on a dashboard: a self-contained view of one kind of data that a layout places, the viewer resizes and rearranges, and narrow screens stack. Home is built from widgets; Analytics and shared reports will use the same ones. A widget can land in any slot of any layout, so it has to hold up at every size, in every state and on every surface it is allowed on. This document is the contract every widget meets, and its workbench is where that is checked.

## Anatomy

A widget is registered with its module's dashboard, such as `homeWidgets`, as a `DashboardWidget`:

| Field      | Use                                                                                                               |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| `id`       | Stable kebab-case widget id, also its key in saved layouts. Renaming it drops saved layouts back to their preset. |
| `title`    | What the widget is, in product words: `Traffic`, `Recent links`. The card shows it and labels its section by it.  |
| `icon`     | The icon beside the title.                                                                                        |
| `minimums` | The smallest box in pixels its most compact tier still works in; see Placement.                                   |
| `element`  | The widget itself, rendered once and kept while layouts change around it.                                         |

A surface offers the widgets in its registry, so being in `homeWidgets` is what puts a widget on Home. The grid renders each widget inside its own context, so the widget's card and settings know whose they are without repeating its id.

The widget is a container component in its product module, such as `src/modules/home/home-traffic.tsx`. It reads its data and settings with hooks and renders its card, a component that takes what those hooks return, such as `HomeTrafficCard`, so the workbench can draw the same card from fixtures. The card assembles the module's blocks inside one `DashboardCard`, which takes:

| Prop          | Use                                                                                                                    |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `description` | The scope in one line: `Clicks in the last 30 days`. Left out when the actions already show it, such as a span switch. |
| `badge`       | A count the title owns, such as the number of links in a list.                                                         |
| `actions`     | The widget's own controls, such as a span or view switch.                                                              |
| `busy`        | Set while the first data is loading; the card is `aria-busy`.                                                          |
| `children`    | The body.                                                                                                              |

The card owns the chrome: the `section` landmark labelled by the title, the title as the handle that carries the card to another place, the body that scrolls with fades where more lies beyond, and the edges and corner grips that resize it. A widget never renders its own card, header or resize affordance, and its content scrolls with the body; only a widget that keeps one part in view while the rest scrolls, such as a map above its list, turns the body's scrolling off with `scrolls={false}` and gives the rest a `ScrollArea` of its own.

Blocks stay as `modules/*/blocks/` define them: pure, previewable parts that take data as props. The widget makes the business decisions and assembles them.

## Placement

A layout is rows of widgets and each widget's settings by id (`DashboardLayout`). Each row has a height in pixels and its widgets share its width by size, in percent. A preset such as `homeClassicLayout` is a layout; a person's changes are saved as their own layout, read back with `parseDashboardLayout`, and fall back to the preset when they no longer hold the widgets shown. The widget never knows its slot or row: it adapts to the box it is given.

Every widget declares a minimum width and height in pixels: the smallest box its most compact tier still works in. Resizing never goes below it, and two cards trade places only when each fits the other's place. Choose it by rendering the widget there in its workbench, not by guessing.

Screens 860px wide or narrower stack every card at full width, each at its row's height. A widget must read well in its compact width tier there.

## Size

The card body is the `dashboard-body` size container. Widgets adapt with container queries on it and nothing else: no measuring in JavaScript, no viewport media queries for content, no fixed card heights. Blocks take the tiers from `dashboardTiers` rather than writing pixel breakpoints of their own.

| Axis   | Tiers                                               |
| ------ | --------------------------------------------------- |
| Width  | `compact` under 360px, `regular`, `wide` from 560px |
| Height | `short` under 260px, `regular`, `tall` from 520px   |

For each tier a widget branches on, decide what shows. Spend room in this order: the key figure, then its trend, then lists, then secondary detail. Drop the lower parts before squeezing the higher ones.

- Never truncate a key figure: stack, shrink its type within the scale, or drop its notes.
- Lists show as many rows as fit, then scroll; the fade says more lies beyond.
- Charts take the room left, never less than a minimum plot height, and drop overviews such as a brush before the plot shrinks.
- Fixed sizes are for marks only: icons and sparklines.

A tier change moves content; it never swaps it. Container queries alone lay a widget out; a part that changes place between tiers renders as a `DashboardShift` and needs nothing else. Its card records where every shift is after each resize, and a hidden `DashboardTierProbe` that the container queries size tells it when a query flips; each shift is then drawn back where it was and springs to where the stylesheet has put it, before the frame paints. A row moves as one shift and the shifts inside it move relative to the row; shapes such as bars also take their new size while text only moves; a shift a tier has just brought into view fades in. Dragging an edge within a tier sets nothing moving, and reduced motion places everything at once. A part with an entrance of its own, such as a bar growing in, plays it once on mount and goes inside a shift, never replaying it on a crossing. Never write a tier's layout twice or animate a tier change with CSS transitions.

## States

The states are the branches the widget has. Write its inventory before building, one line per state, named the way the product talks about it, grouped by what changes:

| Group    | States                                                                                                                                                                       |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data     | `loading`, `empty`, `error`, `unavailable` (analytics is not set up), `partial` (one part missing, such as no last click yet), `refreshing`, `newer` (newer records waiting) |
| Access   | Hidden without the permission; read-only on a shared report                                                                                                                  |
| Surface  | `home`, `analytics`, `share`, wherever a surface's registry includes the widget                                                                                              |
| Size     | Each tier the widget branches on                                                                                                                                             |
| Settings | Each value that changes the content, such as a 24-hour or 30-day span                                                                                                        |

A state the code cannot reach is not a state: never add a branch to show one. Where a design shows a state the code lacks, list it as missing. Combine groups only where the code branches on the combination, such as a skeleton that changes shape per width tier, never as a cross product.

Each data state has one treatment, shared by every widget. Messages in place of content use `DashboardNotice`, an `EmptyState` centred in the room the content would take, under the widget's icon: a title that says what is absent or wrong, and a description of why or what comes next. The not-set-up title is `analyticsNotSetUp`.

- **Loading** is a skeleton in the shape of the loaded content at that tier, with the card `busy` and one visually hidden status line. Never a spinner in place of content.
- **Empty** says what is absent and over which span: `No clicks in the last 7 days`. Empty is never shown as zero figures.
- **Error** shows the error's message, with a retry where the data can be refetched.
- **Unavailable** says analytics is not set up. It is never zero traffic.
- **Partial** keeps what arrived and marks the missing part where it would be, such as `Unavailable` in place of the last click.
- **Refreshing** keeps the current data on screen; a refetch never flashes the skeleton.
- **Newer** never replaces content being read. Hold the snapshot and offer the newer records with a button, as Latest clicks does. Polling pauses while the page is hidden.

A widget without the permission its data needs is left out of the layout. It never renders a permission message.

## Data

- **Scope comes from the surface.** Home reads the whole organization, Analytics the page's selection and a shared report its fixed filter. A widget never hard-codes a time window or filter except as one of its settings.
- **Settings** are read with `useDashboardSetting`, from the values the widget offers and a default. They are saved with the layout and go with the widget when it trades places; a widget renders again only when its own setting changes.
- **The first paint never waits on a query.** Records come from the organization's synced store; pages render before its first sync settles, so a widget that shows synced records stays Loading until they arrive. The route loader starts each widget's queries without awaiting them, as `prefetchHome` does, so the grid renders at once and each widget shows Loading until its read settles.
- **Shared reports** offer only widgets whose data a share allows, and those read only what a share allows: aggregate clicks and visitors, the trend, standard breakdowns and top short-link labels. Never comparison periods, individual visits, change markers, destinations, internal titles or notes. See [analytics sharing](analytics-sharing.md).

## Interaction

- The title is the handle that carries the card. Nothing inside the title block is interactive.
- Controls go in `actions`, as compact controls: segmented controls, ghost buttons, a more link. They wrap below the title in a narrow card.
- The grid resizes from anywhere near a card's edges and corners where the content has no gesture of its own. A part with its own gesture, such as a link, a button, a chart selection or a scrollable list, must be a real interactive element (`a`, `button`, an input or an element with a widget role) or set its own cursor, so the grid leaves it alone.
- Keep interactive elements out of the card's 16px padding: with the gaps, that band is where edges resize.
- No whole-card click targets and no information only on hover; a tooltip repeats something visible or accessible.
- Every control is reachable by keyboard. Keys inside the body never collide with resizing, which uses separators on the card's edges.

## Visual and motion

- Design tokens only: colors, spacing, radii and type. Verify light and dark, and forced colors where the widget draws its own marks.
- Motion carries information, such as a chart easing to a new span. Nothing loops or decorates, and reduced motion removes transitions.
- Heavy rendering, such as the world map, loads lazily and pauses while hidden or off screen.

## Performance

- A widget renders when its data or settings change, never because the layout did. Cards are stable elements; resizing and rearranging only change the grid's styles and the cards' places.
- Adapt to size in CSS. No React render per frame while a card is being resized; a chart that must measure follows animation frames.

## Accessibility and copy

- The card is a section labelled by its title. Lists are lists, tables have headers, figures have visible labels and decorative icons are hidden.
- Live regions announce only that newer records are available, never every refresh.
- Copy is in English, in sentence case, without trailing periods. Spans read the same everywhere: `Last 7 days`, `in the 7 days before`.

## Workbench

Every widget has a workbench preview beside it, `<widget>.preview.tsx`, which the `/ui` catalog collects. `DashboardWorkbench` draws the widget's real card, never a lookalike, on a grid of its own at each size it is drawn at.

- **Every state in the inventory**, at each size tier the widget branches on, in light and dark.
- **Fed at the data boundary**: the card's props, shaped like what its hooks return. Never edit the widget to accept fixtures, and never thread them through props several levels down.
- **Product-shaped data in real quantities**: real-looking short links, destinations, counts and timestamps, never `Item 1`.
- **Loading holds still** until the state changes, rather than resolving after a timeout.
- **Every state is a link.** A `__state` search param selects it, the arrow keys step through the list, and the list is grouped like the inventory.

After every change, flip through every state again: a fix for one state often breaks another.

## Before you finish

| Mistake                                                                                      | Fix                                                        |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| The widget renders its own card or header, or scrolls a part that could scroll with the body | Render one `DashboardCard` and put the content in its body |
| Pixel breakpoints or viewport media queries in the content                                   | Branch on the size tiers of the card body                  |
| A key figure truncated in a compact card                                                     | Stack it, shrink its type or drop its notes                |
| A skeleton shaped unlike the loaded content                                                  | The same shape at the same tier                            |
| Empty or unavailable shown as zero                                                           | Their own states, in the shared wording                    |
| A refetch flashes the skeleton                                                               | Keep the data on screen while refreshing                   |
| A live list replaces rows being read                                                         | Hold the snapshot and offer the newer records              |
| A hard-coded time window                                                                     | A setting, or the surface's scope                          |
| A clickable part without a role or cursor                                                    | A real interactive element, so the grid leaves it alone    |
| Controls in the title block or the padding band                                              | Put them in `actions`                                      |
| A branch added to show a state in the workbench                                              | Leave unreachable states out and list the missing ones     |
| Fixtures such as `Item 1` or three rows                                                      | Product-shaped data in real quantities                     |
| The widget re-renders while the card is resized                                              | Keep it out of layout state and adapt in CSS               |
| A widget on a shared report reading private data                                             | Only what a share allows                                   |

## Status

In place: `DashboardGrid` and `DashboardCard`, row layouts, the widget registry, the classic Home preset, per-person saved layouts with each widget's settings, resizing and rearranging with the minimum-size check, the rule that parts with their own gestures keep them, the size tier constants, `DashboardNotice`, and `DashboardWorkbench` with the Traffic workbench.

Still to build: prefetch limited to the widgets in a layout, each Home widget meeting this contract with a workbench of its own, and the shared report's registry. Of Home's widgets only Where fits a share today: its counts by country are aggregates, while Traffic compares spans, and the others name links. Traffic's workbench shows what it still lacks: its totals truncate in a compact card, and at its minimum the zoom overview falls below the fold instead of dropping.
