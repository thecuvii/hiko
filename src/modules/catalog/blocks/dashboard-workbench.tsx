import * as stylex from '@stylexjs/stylex'
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { background, content, effect, primary, radius, text, themes } from '@/styles/tokens.stylex'
import { DashboardGrid } from '@/components/layout/dashboard-grid'
import type { DashboardWidget } from '@/components/layout/dashboard-widget'

type States = readonly { label: string; states: readonly { value: string; label: string }[] }[]

// A widget's workbench for the /ui catalog: its card in one state of its inventory at a time, at every size it
// is drawn at, each on a grid of its own. The __state search param holds the state, so every state is a link,
// and render can move to another state, as a widget's own controls do.
// The switcher lists the states in their groups beside the cards, or as a menu above them where there is no
// room; the arrow keys step through every state and H hides the switcher for screenshots. It stands apart from
// the design system on purpose, so it never reads as part of what is being judged.
export function DashboardWorkbench({
  widget,
  groups,
  sizes,
  render,
}: {
  widget: Omit<DashboardWidget, 'element'>
  groups: States
  sizes: readonly { label: string; width: number; height: number }[]
  render: (state: string, select: (state: string) => void) => ReactNode
}) {
  const states = groups.flatMap((group) => group.states)
  const requested = useSyncExternalStore(subscribe, readState, () => null)
  const state = states.find((option) => option.value === requested)?.value ?? states[0]?.value ?? ''
  const [hidden, setHidden] = useState(false)
  // Keys reach the workbench from anywhere on the page, so it listens on the window.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      if (
        event.target instanceof Element &&
        event.target.closest('input, textarea, select, [contenteditable="true"]')
      )
        return
      if (event.key === 'h' || event.key === 'H') {
        setHidden((current) => !current)
        return
      }
      const step = steps[event.key]
      if (!step || states.length === 0) return
      event.preventDefault()
      const index = states.findIndex((option) => option.value === state)
      writeState(states[(index + step + states.length) % states.length].value)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [states, state])
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.layout)}>
        <nav aria-label="States" {...stylex.props(themes.dark, styles.list, hidden && styles.hidden)}>
          {groups.map((group) => (
            <div
              key={group.label}
              role="group"
              aria-labelledby={`workbench-${group.label}`}
              {...stylex.props(styles.group)}
            >
              <span id={`workbench-${group.label}`} {...stylex.props(styles.heading)}>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  width="12"
                  height="12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3v4a3 3 0 0 0 3 3h7" />
                  <path d="m10 7 3 3-3 3" />
                </svg>
                {group.label}
              </span>
              {group.states.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={option.value === state}
                  onClick={() => writeState(option.value)}
                  {...stylex.props(styles.option, option.value === state && styles.active)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div {...stylex.props(styles.menu, hidden && styles.hidden)}>
          <select aria-label="State" value={state} onChange={(event) => writeState(event.target.value)}>
            {groups.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.states.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div {...stylex.props(styles.stage)}>
          {sizes.map((size) => (
            <figure key={size.label} {...stylex.props(styles.size)}>
              <figcaption {...stylex.props(styles.caption)}>
                {size.label}, {size.width} × {size.height}
              </figcaption>
              <div {...stylex.props(styles.frame(size.width))}>
                <DashboardGrid
                  widgets={[{ ...widget, element: render(state, writeState) }]}
                  layout={{ rows: [{ height: size.height, widgets: [{ id: widget.id, size: 100 }] }] }}
                  onChange={() => {}}
                />
              </div>
            </figure>
          ))}
        </div>
      </div>
    </div>
  )
}

const steps: Partial<Record<string, number>> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }

// The state lives in the address, outside the router, so changing it never reloads the preview.
const changed = 'dashboard-workbench-state'
const subscribe = (listener: () => void) => {
  window.addEventListener('popstate', listener)
  window.addEventListener(changed, listener)
  return () => {
    window.removeEventListener('popstate', listener)
    window.removeEventListener(changed, listener)
  }
}
const readState = () => new URLSearchParams(window.location.search).get('__state')
const writeState = (value: string) => {
  const url = new URL(window.location.href)
  url.searchParams.set('__state', value)
  window.history.replaceState(window.history.state, '', url)
  window.dispatchEvent(new Event(changed))
}

const system = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
const listWidth = 208

const styles = stylex.create({
  page: { containerType: 'inline-size' },
  layout: {
    display: { default: 'flex', '@container (min-width: 900px)': 'grid' },
    flexDirection: 'column',
    gridTemplateColumns: `${listWidth}px minmax(0, 1fr)`,
    alignItems: 'start',
    gap: 24,
  },
  list: {
    display: { default: 'none', '@container (min-width: 900px)': 'flex' },
    flexDirection: 'column',
    gap: 16,
    position: 'sticky',
    top: 24,
    maxHeight: 'calc(100dvh - 48px)',
    overflowY: 'auto',
    scrollbarWidth: 'none',
    padding: 6,
    borderRadius: radius.lg,
    backgroundColor: background.raised,
    boxShadow: effect.floating,
    fontFamily: system,
    fontSize: text.md,
    lineHeight: 1,
    userSelect: 'none',
  },
  group: { display: 'flex', flexDirection: 'column', gap: 2 },
  heading: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '4px 10px 6px',
    fontSize: text.xs,
    fontWeight: 500,
    color: content.tertiary,
  },
  option: {
    appearance: 'none',
    borderWidth: 0,
    textAlign: 'start',
    padding: '8px 10px',
    borderRadius: radius.md,
    fontFamily: 'inherit',
    fontSize: 'inherit',
    lineHeight: 'inherit',
    backgroundColor: { default: 'transparent', ':is([aria-pressed="true"])': background.subtle },
    color: { default: content.secondary, ':hover': content.primary },
    cursor: 'pointer',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    outline: { default: 'none', ':focus-visible': `2px solid ${primary.border}` },
    outlineOffset: 2,
  },
  active: { color: content.primary, fontWeight: 500 },
  menu: {
    display: { default: 'block', '@container (min-width: 900px)': 'none' },
    fontFamily: system,
    fontSize: text.md,
    fontWeight: 500,
  },
  hidden: { visibility: 'hidden' },
  // Cards keep their widths and scroll sideways rather than shrink into another tier.
  stage: { display: 'flex', flexDirection: 'column', gap: 32, minWidth: 0, overflowX: 'auto' },
  size: { margin: 0, display: 'flex', flexDirection: 'column', gap: 8 },
  caption: { fontFamily: system, fontSize: text.sm, lineHeight: 1, color: content.tertiary },
  frame: (width: number) => ({ width, flexShrink: 0 }),
})
