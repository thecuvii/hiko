import { SearchIcon } from '@/components/icons/search-icon'
import { SidebarMenuButton } from '@/components/ui/sidebar-menu-button'
import { CommandLauncherShortcut } from './blocks/command-launcher-shortcut'
import { useCommandPalette } from './use-command-palette'
import { useShortcutLabel } from '@/components/ui/use-shortcut-label'

// Opens the command palette from the sidebar and shows its shortcut.
export function CommandLauncher() {
  const palette = useCommandPalette()
  return (
    <SidebarMenuButton icon={<SearchIcon />} aria-keyshortcuts="Meta+K Control+K" onClick={palette.show}>
      Search
      <CommandLauncherShortcut>{useShortcutLabel('K')}</CommandLauncherShortcut>
    </SidebarMenuButton>
  )
}
