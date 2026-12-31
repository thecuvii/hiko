import type { LinkOptions, RegisteredRouter } from '@tanstack/react-router'
import type { ReactNode } from 'react'

// One runnable row in the palette. Keywords widen what the query matches; an entry that stays leads to
// another step instead of closing the palette. Live opens as a native link in a new tab.
type CommandEntryBase = {
  id: string
  label: string
  hint?: string
  icon: ReactNode
  keywords?: string
  stays?: boolean
}

export type CommandEntry = CommandEntryBase &
  (
    | { run: () => void; link?: never }
    | { link: LinkOptions<RegisteredRouter, string, '/org/$orgId/live'>; run?: never }
  )
export type CommandEntryGroup = { label: string; items: CommandEntry[] }
