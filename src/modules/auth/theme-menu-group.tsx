import { MenuGroup } from '@/components/ui/menu-group'
import { MenuGroupLabel } from '@/components/ui/menu-group-label'
import { MenuRadioGroup } from '@/components/ui/menu-radio-group'
import { MenuRadioItem } from '@/components/ui/menu-radio-item'
import { themeStore } from '@/styles/theme-store'
import { useTheme } from '@/styles/use-theme'
import { themeOptions } from './theme-options'

// The color theme choice inside a menu.
export function ThemeMenuGroup() {
  const theme = useTheme()
  return (
    <MenuGroup>
      <MenuGroupLabel>Theme</MenuGroupLabel>
      <MenuRadioGroup
        value={theme}
        onValueChange={(next) => {
          const choice = themeOptions.find((item) => item.value === next)
          if (choice) themeStore.setTheme(choice.value)
        }}
      >
        {themeOptions.map(({ value, label, Icon }) => (
          <MenuRadioItem key={value} value={value} icon={<Icon />}>
            {label}
          </MenuRadioItem>
        ))}
      </MenuRadioGroup>
    </MenuGroup>
  )
}
