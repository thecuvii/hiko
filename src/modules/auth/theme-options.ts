import { DarkThemeIcon } from '@/components/icons/dark-theme-icon'
import { LightThemeIcon } from '@/components/icons/light-theme-icon'
import { SystemThemeIcon } from '@/components/icons/system-theme-icon'

// The color themes a person can choose, in menu order.
export const themeOptions = [
  { value: 'system', label: 'System', Icon: SystemThemeIcon },
  { value: 'light', label: 'Light', Icon: LightThemeIcon },
  { value: 'dark', label: 'Dark', Icon: DarkThemeIcon },
] as const
