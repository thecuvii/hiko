import { defineConfig, type Connect, type Plugin } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import stylex from '@stylexjs/unplugin'
import { nitro } from 'nitro/vite'
import { fileURLToPath } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'

function ignoreAbortedDevRequests(): Plugin {
  return {
    name: 'hiko:ignore-aborted-dev-requests',
    apply: 'serve',
    enforce: 'post',
    configureServer(server) {
      // Nitro forwards canceled Miniflare requests to Connect. Catch them after Nitro's
      // post middleware and before Vite broadcasts otherwise-real errors to HMR clients.
      return () => {
        server.middlewares.use(
          (
            error: unknown,
            request: IncomingMessage,
            response: ServerResponse,
            next: Connect.NextFunction,
          ) => {
            const disconnected =
              request.aborted ||
              (response.destroyed && !response.writableEnded) ||
              (request.destroyed && request.socket.destroyed)
            if (
              disconnected &&
              error instanceof Error &&
              error.message === 'aborted' &&
              'code' in error &&
              error.code === 'ECONNRESET'
            )
              return
            next(error)
          },
        )
      }
    },
  }
}

export default defineConfig({
  resolve: { tsconfigPaths: true },
  environments: {
    // Nitro's workerd dev runner evaluates ESM; prebundle CommonJS dependencies.
    nitro: { optimizeDeps: { noDiscovery: false, exclude: ['nitro'] } },
    ssr: {
      optimizeDeps: {
        noDiscovery: false,
        exclude: ['nitro'],
        include: ['react', 'react/jsx-runtime', 'react-dom/server', '@stylexjs/stylex', 'qrcode'],
      },
    },
  },
  plugins: [
    tanstackStart({ server: { entry: 'server/entry.ts' } }),
    nitro(),
    // StyleX resolves theme variable imports itself, so it needs the same @/ alias as TypeScript.
    stylex.vite({
      useCSSLayers: true,
      dev: false,
      aliases: { '@/*': [fileURLToPath(new URL('./src/*', import.meta.url))] },
    }),
    react(),
    ignoreAbortedDevRequests(),
  ],
})
