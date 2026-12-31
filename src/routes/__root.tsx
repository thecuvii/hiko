import { ClientOnly, HeadContent, Scripts, createRootRouteWithContext } from '@tanstack/react-router'
import { lazy, Suspense, useState } from 'react'

import appCss from '@/styles.css?url'
import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url'
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import * as stylex from '@stylexjs/stylex'
import { background, content, text, themes } from '@/styles/tokens.stylex'
import { useTheme } from '@/styles/use-theme'
import { Toaster } from '@/components/ui/toaster'
import { initialTime } from '@/components/ui/initial-time'
import { renderTimeContext } from '@/components/ui/render-time-context'
import { timeZoneContext } from '@/components/ui/time-zone-context'
import { viewerTimeZone } from '@/modules/analytics/viewer-time-zone'
import { viewerTimeZoneStore } from '@/modules/analytics/viewer-time-zone-store'
import { useViewerTimeZone } from '@/modules/analytics/use-viewer-time-zone'
import { useRememberTimeZone } from '@/modules/analytics/use-remember-time-zone'

const Devtools = import.meta.env.DEV
  ? lazy(() => import('@/modules/devtools/devtools').then((module) => ({ default: module.Devtools })))
  : null

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Hiko',
      },
    ],
    links: [
      { rel: 'icon', href: 'data:,' },
      { rel: 'preload', href: interLatin, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      ...(import.meta.env.DEV ? [{ rel: 'stylesheet', href: '/virtual:stylex.css' }] : []),
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
    scripts: import.meta.env.DEV ? [{ type: 'module', src: '/@id/virtual:stylex:runtime' }] : [],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const { queryClient } = Route.useRouteContext()
  const theme = useTheme()
  const [renderedAt] = useState(initialTime)
  const timeZone = useViewerTimeZone()
  const [timeZoneSource] = useState(() => ({
    subscribe: viewerTimeZoneStore.subscribe,
    getSnapshot: viewerTimeZone,
    getServerSnapshot: () => timeZone,
  }))
  useRememberTimeZone()
  return (
    <html
      lang="en"
      data-time-zone={timeZone}
      data-rendered-at={renderedAt}
      {...stylex.props(styles.html, colorSchemes[theme], themeVars[theme])}
    >
      <head>
        <HeadContent />
      </head>
      <body {...stylex.props(styles.body)}>
        <div {...stylex.props(styles.root)}>
          <renderTimeContext.Provider value={renderedAt}>
            <timeZoneContext.Provider value={timeZoneSource}>
              <QueryClientProvider client={queryClient}>
                {children}
                {Devtools && (
                  <ClientOnly>
                    <Suspense fallback={null}>
                      <Devtools />
                    </Suspense>
                  </ClientOnly>
                )}
              </QueryClientProvider>
              <Toaster />
            </timeZoneContext.Provider>
          </renderTimeContext.Provider>
        </div>

        <Scripts />
      </body>
    </html>
  )
}

// The system setting needs no override; a chosen theme pins both the tokens and native controls.
const themeVars = { system: null, light: themes.light, dark: themes.dark }

const colorSchemes = stylex.create({
  system: {},
  light: { colorScheme: 'light' },
  dark: { colorScheme: 'dark' },
})

const styles = stylex.create({
  html: { colorScheme: 'light dark', scrollbarGutter: 'stable' },
  body: {
    margin: 0,
    position: 'relative',
    fontFamily: '"Inter Variable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
    lineHeight: 1.5,
    fontSize: text.md,
    fontWeight: 400,
    WebkitFontSmoothing: 'antialiased',
    color: content.primary,
    backgroundColor: background.canvas,
  },
  root: { isolation: 'isolate' },
})
