import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Command } from '@/components/ui/command'
import { CommandCollection } from '@/components/ui/command-collection'
import { CommandContext } from '@/components/ui/command-context'
import { CommandEmpty } from '@/components/ui/command-empty'
import { CommandFooter } from '@/components/ui/command-footer'
import { CommandFooterNote } from '@/components/ui/command-footer-note'
import { CommandGroup } from '@/components/ui/command-group'
import { CommandGroupLabel } from '@/components/ui/command-group-label'
import { CommandHeader } from '@/components/ui/command-header'
import { CommandInput } from '@/components/ui/command-input'
import { CommandItem } from '@/components/ui/command-item'
import { CommandList } from '@/components/ui/command-list'
import { CommandShortcut } from '@/components/ui/command-shortcut'
import type { CommandEntry, CommandEntryGroup } from './command-entry'
import { useCommandPalette } from './use-command-palette'

// A query field over grouped entries. Running an entry closes the palette unless it leads to another step;
// from a later step, Escape goes back. Link entries open through the native anchor.
export function CommandChoices({
  icon,
  label,
  placeholder,
  context,
  groups,
  query,
  onQueryChange,
  nested = false,
}: {
  icon: ReactNode
  label: string
  placeholder: string
  context: string
  groups: CommandEntryGroup[]
  query: string
  onQueryChange: (query: string) => void
  nested?: boolean
}) {
  const palette = useCommandPalette()
  return (
    <Command items={groups} value={query} onValueChange={onQueryChange}>
      <CommandHeader icon={icon}>
        <CommandInput aria-label={label} placeholder={placeholder} />
        <CommandContext>context: {context}</CommandContext>
      </CommandHeader>
      <CommandEmpty>Nothing matches “{query.trim()}”</CommandEmpty>
      <CommandList>
        {(group: CommandEntryGroup) => (
          <CommandGroup key={group.label} items={group.items}>
            <CommandGroupLabel>{group.label}</CommandGroupLabel>
            <CommandCollection>
              {(entry: CommandEntry) => (
                <CommandItem
                  key={entry.id}
                  value={entry}
                  icon={entry.icon}
                  hint={entry.hint}
                  render={entry.link ? <Link {...entry.link} target="_blank" rel="noopener" /> : undefined}
                  onClick={() => {
                    if (!entry.link) entry.run()
                    if (!entry.stays) palette.leave()
                  }}
                >
                  {entry.label}
                </CommandItem>
              )}
            </CommandCollection>
          </CommandGroup>
        )}
      </CommandList>
      <CommandFooter>
        <CommandFooterNote>
          <CommandShortcut>↑</CommandShortcut>
          <CommandShortcut>↓</CommandShortcut>
          to move
          <CommandShortcut>⏎</CommandShortcut>
          to run
        </CommandFooterNote>
        <CommandShortcut>esc</CommandShortcut>
        {nested ? 'to go back' : 'to close'}
      </CommandFooter>
    </Command>
  )
}
