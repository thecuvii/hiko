import { useState } from 'react'
import type { ReactNode } from 'react'
import { AddIcon } from '@/components/icons/add-icon'
import { AnalyticsIcon } from '@/components/icons/analytics-icon'
import { ArchiveIcon } from '@/components/icons/archive-icon'
import { HomeIcon } from '@/components/icons/home-icon'
import { SearchIcon } from '@/components/icons/search-icon'
import { SettingsIcon } from '@/components/icons/settings-icon'
import { TagIcon } from '@/components/icons/tag-icon'
import { Button } from './button'
import { Command } from './command'
import { CommandBody } from './command-body'
import { CommandCollection } from './command-collection'
import { CommandContent } from './command-content'
import { CommandContext } from './command-context'
import { CommandEmpty } from './command-empty'
import { CommandFooter } from './command-footer'
import { CommandFooterNote } from './command-footer-note'
import { CommandGroup } from './command-group'
import { CommandGroupLabel } from './command-group-label'
import { CommandHeader } from './command-header'
import { CommandInput } from './command-input'
import { CommandItem } from './command-item'
import { CommandList } from './command-list'
import { CommandShortcut } from './command-shortcut'
import { CommandTitle } from './command-title'
import { Dialog } from './dialog'
import { DialogTrigger } from './dialog-trigger'
import { Text } from './text'

type Item = { id: string; label: string; hint?: string; icon: ReactNode }

const groups: { label: string; items: Item[] }[] = [
  {
    label: 'Selection',
    items: [
      { id: 'archive', label: 'Archive', hint: '3 items', icon: <ArchiveIcon /> },
      { id: 'tag', label: 'Add a tag…', hint: '3 items', icon: <TagIcon /> },
    ],
  },
  { label: 'Create', items: [{ id: 'new', label: 'New item', icon: <AddIcon /> }] },
  {
    label: 'Go to',
    items: [
      { id: 'home', label: 'Home', hint: 'Page', icon: <HomeIcon /> },
      { id: 'reports', label: 'Reports', hint: 'Page', icon: <AnalyticsIcon /> },
      { id: 'settings', label: 'Settings', hint: 'Page', icon: <SettingsIcon /> },
    ],
  },
]

// Archive leads to a confirmation step: a CommandTitle in the header and a CommandBody in place of the list.
export default function CommandPreview() {
  const [query, setQuery] = useState('')
  const [confirming, setConfirming] = useState(false)
  const shown = groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase())),
    }))
    .filter((group) => group.items.length)
  return (
    <Dialog onOpenChange={() => setConfirming(false)}>
      <DialogTrigger render={<Button />}>Open command palette</DialogTrigger>
      <CommandContent aria-label="Command palette">
        {confirming ? (
          <>
            <CommandHeader icon={<ArchiveIcon />}>
              <CommandTitle>Archive 3 items</CommandTitle>
              <CommandContext>context: 3 selected items</CommandContext>
            </CommandHeader>
            <CommandBody>
              <Text size="sm">Will change</Text>
              <Text>Launch page, Spring offer and Old campaign stop being shown.</Text>
            </CommandBody>
            <CommandFooter>
              <CommandFooterNote>3 items will change. You can undo it.</CommandFooterNote>
              <Button size="sm" onClick={() => setConfirming(false)}>
                Back
              </Button>
              <Button size="sm" variant="primary" autoFocus>
                Apply
                <CommandShortcut>⏎</CommandShortcut>
              </Button>
            </CommandFooter>
          </>
        ) : (
          <Command items={shown} value={query} onValueChange={setQuery}>
            <CommandHeader icon={<SearchIcon />}>
              <CommandInput aria-label="Search commands" placeholder="Type a command or search" />
              <CommandContext>context: 3 selected items</CommandContext>
            </CommandHeader>
            <CommandEmpty>No matching commands</CommandEmpty>
            <CommandList>
              {(group: (typeof groups)[number]) => (
                <CommandGroup key={group.label} items={group.items}>
                  <CommandGroupLabel>{group.label}</CommandGroupLabel>
                  <CommandCollection>
                    {(item: Item) => (
                      <CommandItem
                        key={item.id}
                        value={item}
                        icon={item.icon}
                        hint={item.hint}
                        onClick={() => setConfirming(item.id === 'archive')}
                      >
                        {item.label}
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
            </CommandFooter>
          </Command>
        )}
      </CommandContent>
    </Dialog>
  )
}
