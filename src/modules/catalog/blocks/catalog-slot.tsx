import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// One example slot in a canvas group. The stage is the preview's boundary: a scroll container, so wide examples
// and touch gestures stay native, and a layout container, so fixed-position parts stay inside their example.
export function CatalogSlot({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <article id={id} aria-labelledby={`${id}-label`} {...stylex.props(styles.slot)}>
      <h3 id={`${id}-label`} {...stylex.props(styles.label)}>
        {label}
      </h3>
      <div data-catalog-preview {...stylex.props(styles.stage)}>
        {children}
      </div>
    </article>
  )
}

const styles = stylex.create({
  slot: { display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 },
  label: { margin: 0, color: content.tertiary, fontSize: text.sm, fontWeight: 500 },
  stage: {
    minWidth: 0,
    // Room for focus rings and shadows at the edges of the scroll container.
    padding: 8,
    margin: -8,
    overflow: 'auto',
    overscrollBehavior: 'contain',
    contain: 'layout',
    touchAction: 'auto',
  },
})
