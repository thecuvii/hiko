import { Skeleton } from '@/components/ui/skeleton'

// Stands in for the map while it loads, filling AnalyticsGeographyBody's map slot, so nothing changes size
// when it arrives.
export function AnalyticsGeographyMapPlaceholder() {
  return <Skeleton shape="block" width="100%" height="100%" />
}
