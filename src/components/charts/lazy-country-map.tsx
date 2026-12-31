import { CatchBoundary, ClientOnly } from '@tanstack/react-router'
import { lazy, Suspense, type ComponentProps, type ReactNode } from 'react'

// The map in its own chunk so the world geometry stays out of the server render and first paint.
const CountryMap = lazy(() =>
  import.meta.env.SSR
    ? new Promise<never>(() => {})
    : import('./country-map').then((module) => ({ default: module.CountryMap })),
)

// CountryMap, loaded only in the browser once the page has hydrated; `fallback` holds its place until the
// map chunk arrives, as the list beside it carries the numbers.
export function LazyCountryMap({
  fallback,
  ...props
}: ComponentProps<typeof CountryMap> & { fallback: ReactNode }) {
  return (
    <ClientOnly fallback={fallback}>
      <CatchBoundary getResetKey={() => 'country-map'} errorComponent={() => fallback}>
        <Suspense fallback={fallback}>
          <CountryMap {...props} />
        </Suspense>
      </CatchBoundary>
    </ClientOnly>
  )
}
