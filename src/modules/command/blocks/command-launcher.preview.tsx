import * as stylex from '@stylexjs/stylex'
import { SearchIcon } from '@/components/icons/search-icon'
import { Sidebar } from '@/components/ui/sidebar'
import { SidebarHeader } from '@/components/ui/sidebar-header'
import { SidebarMenuButton } from '@/components/ui/sidebar-menu-button'
import { CommandLauncherShortcut } from './command-launcher-shortcut'

// The launcher as the sidebar header shows it, under the organization switcher.
export default function CommandLauncherPreview() {
  return (
    <Sidebar xstyle={styles.sidebar}>
      <SidebarHeader>
        <SidebarMenuButton icon={<SearchIcon />}>
          Search
          <CommandLauncherShortcut>⌘K</CommandLauncherShortcut>
        </SidebarMenuButton>
      </SidebarHeader>
    </Sidebar>
  )
}

const styles = stylex.create({
  sidebar: { width: 248, height: 'auto' },
})
