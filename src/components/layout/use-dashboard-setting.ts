import { useContext, useSyncExternalStore } from 'react'
import { dashboardSettingsContext } from './dashboard-settings-context'
import { dashboardWidgetContext } from './dashboard-widget-context'

// One setting of the widget being rendered, such as the span Traffic shows: one of its values, saved with the
// layout. A saved value that is no longer one of them reads as the fallback.
export function useDashboardSetting<const Value extends string>(
  key: string,
  values: readonly Value[],
  fallback: Value,
): [Value, (value: Value) => void] {
  const settings = useContext(dashboardSettingsContext)
  const id = useContext(dashboardWidgetContext)?.id
  const read = () => (id === undefined ? undefined : settings?.read(id, key))
  const saved = useSyncExternalStore(settings?.subscribe ?? unsubscribed, read, read)
  return [
    values.find((value) => value === saved) ?? fallback,
    (value) => {
      if (id !== undefined) settings?.write(id, key, value)
    },
  ]
}

const unsubscribed = () => () => {}
