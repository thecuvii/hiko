import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select-content'
import { SelectItem } from '@/components/ui/select-item'
import { SelectValue } from '@/components/ui/select-value'
import { CatalogSelectTrigger } from '@/modules/catalog/blocks/catalog-select-trigger'
import { themeStore } from '@/styles/theme-store'
import { useTheme } from '@/styles/use-theme'
import { themeOptions } from '@/modules/auth/theme-options'

const themes = themeOptions.map(({ value, label }) => ({ value, label: `${label} theme` }))

// Previews follow the app theme, so both palettes can be checked side by side with the browser.
export function CatalogThemeSelect() {
  const theme = useTheme()
  return (
    <Select
      items={themes}
      value={theme}
      onValueChange={(next) => {
        const choice = themes.find((item) => item.value === next)
        if (choice) themeStore.setTheme(choice.value)
      }}
    >
      <CatalogSelectTrigger aria-label="Theme">
        <SelectValue />
      </CatalogSelectTrigger>
      <SelectContent>
        {themes.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
