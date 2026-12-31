import { Icon } from './icon'
import type { IconLayers, IconProps } from './icon'
import { SystemThemeIcon } from './system-theme-icon'

export type DeviceIconDevice = 'desktop' | 'mobile' | 'tablet' | 'tv'

// Coarse client-device silhouettes; omit the value for the device category or unknown clients.
export function DeviceIcon({ device, ...props }: IconProps & { device?: DeviceIconDevice }) {
  if (device === 'desktop') return <SystemThemeIcon {...props} />
  return <Icon {...props} layers={layers[device ?? 'unknown']} />
}

const layers: Record<Exclude<DeviceIconDevice, 'desktop'> | 'unknown', IconLayers> = {
  unknown: {
    tint: <rect x="1.75" y="2.75" width="11.5" height="9.5" rx="1.5" />,
    shape: (
      <>
        <path d="M8.25 12.25h-5a1.5 1.5 0 0 1-1.5-1.5v-6.5a1.5 1.5 0 0 1 1.5-1.5h8.5a1.5 1.5 0 0 1 1.5 1.5v1.5M6.5 12.25v3M3.75 15.25h5.5" />
        <rect x="10.75" y="7.25" width="5.5" height="9" rx="1.25" />
        <path d="M13 14.25h1" />
      </>
    ),
  },
  mobile: {
    tint: <rect x="5.25" y="1.75" width="7.5" height="14.5" rx="1.75" />,
    shape: (
      <>
        <rect x="5.25" y="1.75" width="7.5" height="14.5" rx="1.75" />
        <path d="M7.5 3.75h3M7.5 14.25h3" />
      </>
    ),
  },
  tablet: {
    tint: <rect x="3.5" y="1.75" width="11" height="14.5" rx="1.75" />,
    shape: (
      <>
        <rect x="3.5" y="1.75" width="11" height="14.5" rx="1.75" />
        <circle cx="9" cy="14.25" r="0.6" fill="currentColor" stroke="none" />
      </>
    ),
  },
  tv: {
    tint: <rect x="1.75" y="4.25" width="14.5" height="10" rx="2" />,
    shape: (
      <>
        <rect x="1.75" y="4.25" width="14.5" height="10" rx="2" />
        <path d="M6 1.75l3 2.5 3-2.5M5.5 14.25v1.5M12.5 14.25v1.5" />
      </>
    ),
  },
}
