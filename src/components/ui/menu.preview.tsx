import { useState } from 'react'
import { DarkThemeIcon } from '@/components/icons/dark-theme-icon'
import { DeleteIcon } from '@/components/icons/delete-icon'
import { EditIcon } from '@/components/icons/edit-icon'
import { LightThemeIcon } from '@/components/icons/light-theme-icon'
import { MoreIcon } from '@/components/icons/more-icon'
import { Button } from './button'
import { Menu } from './menu'
import { MenuContent } from './menu-content'
import { MenuGroup } from './menu-group'
import { MenuGroupLabel } from './menu-group-label'
import { MenuItem } from './menu-item'
import { MenuRadioGroup } from './menu-radio-group'
import { MenuRadioItem } from './menu-radio-item'
import { MenuSeparator } from './menu-separator'
import { MenuTrigger } from './menu-trigger'

export default function MenuPreview() {
  const [theme, setTheme] = useState('light')
  return (
    <Menu>
      <MenuTrigger render={<Button size="icon" aria-label="More actions" />}>
        <MoreIcon />
      </MenuTrigger>
      <MenuContent align="start">
        <MenuItem icon={<EditIcon />}>Edit</MenuItem>
        <MenuSeparator />
        <MenuGroup>
          <MenuGroupLabel>Theme</MenuGroupLabel>
          <MenuRadioGroup value={theme} onValueChange={setTheme}>
            <MenuRadioItem value="light" icon={<LightThemeIcon />}>
              Light
            </MenuRadioItem>
            <MenuRadioItem value="dark" icon={<DarkThemeIcon />}>
              Dark
            </MenuRadioItem>
          </MenuRadioGroup>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem icon={<DeleteIcon />} variant="danger">
          Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}
