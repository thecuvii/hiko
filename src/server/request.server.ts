import { Effect, Option } from 'effect'
import { createAuth } from '@/modules/auth/auth.server'
import { limitOtpRequest } from '@/modules/auth/limit-otp-request.server'
import { DomainRepository } from '@/modules/domains/domain.repository.server'
import { resolveLink } from '@/modules/links/resolve-link.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { forwardQuery } from '@/modules/links/forward-query'
import { unavailableLinkPage } from '@/modules/links/unavailable-link-page'
import { authorizeLinkVisit } from '@/modules/links/authorize-link-visit.server'
import { limitPasswordPost } from '@/modules/links/limit-password-post.server'
import { evaluateLinkRoute } from '@/modules/links/evaluate-link-route'
import type { RouteOutcome } from '@/modules/analytics/route-outcome'
import { Analytics } from '@/modules/analytics/analytics.service.server'
import { parseUserAgent } from '@/modules/analytics/parse-user-agent'
import { snapshotUtm } from '@/modules/analytics/snapshot-utm'
import { socialPreviewPage } from '@/modules/links/social-preview-page'
import { AppError } from './app-error'
import { runEffect } from './run-effect.server'
import { serviceLayers } from './service-layers.server'
import { createApi } from './api.server'
import { secureResponse } from './secure-response.server'
import { parseShortPath } from '@/modules/domains/parse-short-path'
import { validBasePath } from '@/modules/domains/valid-base-path'
import { serveLinkImage } from '@/modules/links/serve-link-image.server'
import { LoggerContext } from './logger-context.server'
import { withRequestLog } from './with-request-log.server'
import { recordFailure } from './record-failure.server'
import { runLoggedJob } from './run-logged-job.server'
import { deploymentLogContext } from './deployment-log-context.server'
import { withLogTiming } from './with-log-timing.server'
import { devtoolsEnabled } from '@/modules/devtools/devtools-enabled'
import { notifySync } from '@/modules/sync/notify-sync.server'
import { SyncRepository, syncRepositoryD1, type SyncClockState } from '@/modules/sync/sync.repository.server'
import { createDb } from './db.server'
import { openSyncSocket } from '@/modules/sync/open-sync-socket.server'

// Cloudflare reports coordinates as text; only whole degrees are kept.
const wholeDegrees = (value: unknown, maximum: number) => {
  if (typeof value !== 'string' || value.trim() === '') return null
  const coordinate = Number(value)
  return Number.isFinite(coordinate) && coordinate >= -maximum && coordinate <= maximum
    ? Math.round(coordinate)
    : null
}

export async function handleRequest(
  request: Request,
  env: Cloudflare.Env,
  ctx: { waitUntil: (promise: Promise<unknown>) => void },
  render: () => Promise<Response>,
): Promise<Response> {
  const log = LoggerContext.scope.storage.getStore()
  if (!log) return withRequestLog(request, () => handleRequest(request, env, ctx, render))

  log.set(deploymentLogContext(env))
  const url = new URL(request.url)
  const management = url.host === new URL(env.APP_URL).host
  const sharedAnalytics = /^\/(?:share\/analytics|api\/shared-analytics)\/?$/.test(url.pathname)
  // Fingerprinted management assets, published images (for at most an hour) and privately cached site icons
  // keep their caching; short links never are cached.
  const cacheable =
    management &&
    (url.pathname.startsWith('/assets/') ||
      url.pathname.startsWith('/link-images/') ||
      /^\/api\/organizations\/[^/]+\/favicons\/[^/]+$/.test(url.pathname))
  // Whatever a management request changes, through the API or Better Auth, reaches the organization's open tabs.
  const readOnlyPost =
    request.method === 'POST' &&
    (url.pathname === '/api/shared-analytics' ||
      url.pathname === '/api/invite-links/preview' ||
      /^\/api\/organizations\/[^/]+\/(?:link-metadata|analytics\/shares\/preview|assistant\/.+)$/.test(
        url.pathname,
      ))
  const mayMutate =
    management &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method) &&
    !readOnlyPost &&
    (url.pathname.startsWith('/api/auth/') ||
      request.headers.has('cookie') ||
      request.headers.has('authorization') ||
      url.pathname === '/api/devtools' ||
      url.pathname.startsWith('/api/devtools/'))
  const sync = mayMutate ? syncRepositoryD1(createDb(env.DB)) : undefined
  let syncedBefore: SyncClockState | undefined
  const parseOrganizationId = (raw: string) => {
    let organizationId: string
    try {
      organizationId = decodeURIComponent(raw)
    } catch {
      throw new AppError({ code: 'INVALID_REQUEST', message: 'Invalid organization ID.', status: 400 })
    }
    if (!organizationId || organizationId.length > 200 || /[\s/?#]/u.test(organizationId))
      throw new AppError({ code: 'INVALID_REQUEST', message: 'Invalid organization ID.', status: 400 })
    return organizationId
  }
  try {
    let response: Response
    if (management) {
      log.set({ surface: 'management', path: '/management' })
      // A sync-clock read failure logs its diagnostic without blocking business mutations.
      if (sync)
        syncedBefore = Option.getOrUndefined(
          await runEffect(
            Effect.flatMap(SyncRepository, (repo) => repo.clock()).pipe(
              Effect.provide(sync),
              Effect.tapError((error) => Effect.sync(() => recordFailure(log, error, 'sync.clock'))),
              Effect.option,
            ),
          ),
        )
      if (url.pathname.startsWith('/api/auth/')) {
        log.set({ path: '/api/auth/*', operation: 'auth.handler' })
        const limited = await runEffect(limitOtpRequest(request, env))
        if (limited) log.set({ errorCode: limited.status === 429 ? 'TOO_MANY_REQUESTS' : 'UNAVAILABLE' })
        response = limited ?? (await createAuth(env).handler(request))
      } else if (url.pathname.startsWith('/api/')) {
        log.set({ path: '/api/*' })
        const socket = /^\/api\/organizations\/([^/]+)\/sync\/socket$/.exec(url.pathname)
        if (socket && request.headers.get('upgrade') === 'websocket') {
          log.set({ path: '/api/organizations/:organizationId/sync/socket', operation: 'sync.socket' })
          // The upgrade response carries the socket, so it skips the header rewrite below.
          return await openSyncSocket(request, env, parseOrganizationId(socket[1]))
        }
        const machine = /^\/api\/organizations\/([^/]+)\/(mcp|automation\/([^/]+))$/.exec(url.pathname)
        if (url.pathname === '/api/devtools' || url.pathname.startsWith('/api/devtools/')) {
          log.set({ path: '/api/devtools/*', operation: 'devtools.request' })
          if (!import.meta.env.DEV || !devtoolsEnabled(env))
            throw new AppError({ code: 'NOT_FOUND', message: 'This route does not exist.', status: 404 })
          const { handleDevtoolsRequest } = await import('@/modules/devtools/handle-devtools-request.server')
          response = await handleDevtoolsRequest(request, env)
        } else if (machine) {
          const organizationId = parseOrganizationId(machine[1])
          if (machine[2] === 'mcp') {
            log.set({ path: '/api/organizations/:organizationId/mcp', operation: 'mcp.request' })
            const { handleMcpRequest } = await import('@/modules/mcp/handle-mcp-request.server')
            response = await handleMcpRequest(request, env, organizationId)
          } else {
            log.set({ path: '/api/organizations/:organizationId/automation/:operation' })
            const { handleAutomationRequest } =
              await import('@/modules/automation/handle-automation-request.server')
            response = await handleAutomationRequest(request, env, organizationId, machine[3])
          }
        } else response = await createApi(env, ctx, log).fetch(request)
      } else if (url.pathname === '/health') {
        log.set({ path: '/health' })
        response = Response.json({ status: 'ok' })
      } else if (url.pathname.startsWith('/link-images/')) {
        log.set({ path: '/link-images/*' })
        response = await runEffect(serveLinkImage(request, env, ctx))
      } else {
        if (url.pathname.startsWith('/assets/')) log.set({ path: '/assets/*' })
        response = await render()
      }
    } else {
      log.set({ surface: 'short-link', path: '/short-link' })
      const layers = serviceLayers(env)
      const challengePath = '/.well-known/hiko-domain'
      if (url.pathname === '/robots.txt') {
        // Crawling stays allowed so social previews work; the noindex header keeps short links out of search.
        log.set({ path: '/robots.txt' })
        response = new Response('User-agent: *\nAllow: /\n', {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        })
      } else if (url.pathname === '/favicon.ico') {
        log.set({ path: '/favicon.ico' })
        response = new Response(null, { status: 404 })
      } else if (
        url.pathname.endsWith(challengePath) &&
        validBasePath(url.pathname.slice(0, -challengePath.length))
      ) {
        log.set({ path: '/domain-challenge' })
        if (!['GET', 'HEAD'].includes(request.method)) {
          log.set({ errorCode: 'METHOD_NOT_ALLOWED' })
          response = unavailableLinkPage(405, 'GET, HEAD')
        } else {
          const domain = await runEffect(
            Effect.flatMap(DomainRepository, (repo) =>
              repo.byAddress(url.hostname.toLowerCase(), url.pathname.slice(0, -challengePath.length)),
            ).pipe(Effect.provide(layers)),
          )
          response = domain
            ? new Response(domain.ownershipToken)
            : new Response('Unknown domain', { status: 404 })
        }
      } else {
        const limited = await runEffect(limitPasswordPost(request, env))
        if (limited) {
          log.set({ errorCode: 'RATE_LIMITED', status: limited.status })
          return secureResponse(limited, false, true)
        }
        const hostname = url.hostname.toLowerCase()
        const address = parseShortPath(url.pathname)
        const { link, fallbackUrl, domainId } = address
          ? await runEffect(
              resolveLink(hostname, address.slug, address.basePath).pipe(
                withLogTiming('linkResolve'),
                Effect.provide(layers),
              ),
            )
          : { link: null, fallbackUrl: null, domainId: null }
        // A domain's fallback replaces the not-found and unavailable pages for safe read methods only.
        const unavailable = (error: AppError, fallback: string | null) => {
          if (!['GET', 'HEAD'].includes(request.method)) {
            log.set({ errorCode: 'METHOD_NOT_ALLOWED' })
            return unavailableLinkPage(405, 'GET, HEAD')
          }
          if (!fallback) throw error
          log.set({ action: 'fallback', fallback: error.code })
          return new Response(null, { status: 302, headers: { Location: fallback } })
        }
        if (!link || !address) {
          // Paths that are no short code, or none on a domain without a fallback, go to the fallback of the
          // domain whose base path holds them, such as an old site's pages or a base path without its slash.
          response = unavailable(
            new AppError({ code: 'NOT_FOUND', message: 'This short link does not exist.', status: 404 }),
            fallbackUrl ??
              (await runEffect(
                Effect.flatMap(LinkRepository, (repo) => repo.fallbackFor(hostname, url.pathname)).pipe(
                  Effect.provide(layers),
                ),
              )),
          )
        } else {
          const country = typeof request.cf?.country === 'string' ? request.cf.country : ''
          const userAgent = request.headers.get('user-agent') ?? ''
          // Counts a GET visit and the route branch that served it. HEAD and password POSTs are not visits.
          const recordClick = (outcome: RouteOutcome, destination: string | null = null) => {
            if (request.method !== 'GET') return
            const click = Effect.flatMap(Analytics, (analytics) =>
              analytics.record({
                organizationId: link.organizationId,
                // The domain visited, which an earlier address keeps after its link moved elsewhere.
                domainId,
                linkId: link.id,
                ip: request.headers.get('cf-connecting-ip') ?? '',
                userAgent,
                country,
                referrer: request.headers.get('referer') ?? '',
                outcome,
                utm: snapshotUtm(destination),
                latitude: wholeDegrees(request.cf?.latitude, 90),
                longitude: wholeDegrees(request.cf?.longitude, 180),
                city: typeof request.cf?.city === 'string' ? request.cf.city : '',
                timeZone: typeof request.cf?.timezone === 'string' ? request.cf.timezone : '',
              }),
            )
            ctx.waitUntil(
              runLoggedJob('analytics.record', (child) => {
                child.set({ organizationId: link.organizationId, linkId: link.id, outcome })
                return runEffect(click.pipe(Effect.provide(layers)))
              }),
            )
          }
          // Archived links are unavailable independently of the editable graph.
          if (link.archivedAt !== null) {
            response = unavailable(
              new AppError({
                code: 'LINK_GONE',
                message: 'This short link is no longer available.',
                status: 410,
              }),
              fallbackUrl,
            )
          } else {
            let access: Response | null = null
            const authorizeVisit = authorizeLinkVisit(
              request,
              link,
              `${address.basePath}/${address.slug}`,
              env,
              log,
            )
            const agent = parseUserAgent(userAgent)
            const route = await runEffect(
              evaluateLinkRoute(
                { ...link, preview: link.preview !== null },
                {
                  country,
                  os: agent.os,
                  traffic: agent.traffic === 'preview' ? 'preview' : 'human',
                  now: Date.now(),
                  passwordVerified: false,
                },
                link.workflow,
                authorizeVisit.pipe(
                  Effect.map((response) => {
                    access = response
                    return response === null
                  }),
                ),
              ).pipe(
                withLogTiming('linkWorkflow'),
                Effect.mapError(
                  (cause) =>
                    new AppError({
                      code: 'INVALID_WORKFLOW',
                      message: 'This route is unavailable.',
                      status: 503,
                      cause,
                    }),
                ),
              ),
            )
            if (route.outcome === 'expired') {
              recordClick('expired')
              response = unavailable(
                new AppError({
                  code: 'LINK_GONE',
                  message: 'This short link is no longer available.',
                  status: 410,
                }),
                fallbackUrl,
              )
            } else {
              // Without a password node, method validation still belongs to the HTTP boundary.
              if (!link.passwordProtected) access = await runEffect(authorizeVisit)
              const accessResponse = access as Response | null
              if (accessResponse) {
                response = accessResponse
                if (accessResponse.status === 401) recordClick('password')
              } else if (route.outcome === 'preview' && link.preview) {
                log.set({ organizationId: link.organizationId, linkId: link.id, action: 'preview' })
                response = socialPreviewPage(
                  link.preview,
                  `${url.origin}${url.pathname}`,
                  request.method === 'HEAD',
                )
                recordClick('preview')
              } else if (route.destination && route.outcome !== 'archived') {
                if (link.passwordProtected) {
                  url.searchParams.delete('password')
                  url.searchParams.delete('pw')
                }
                const location = forwardQuery(route.destination, url.searchParams)
                log.set({ organizationId: link.organizationId, linkId: link.id, action: 'redirect' })
                response = new Response(null, {
                  status: 302,
                  headers: { Location: location },
                })
                recordClick(route.outcome, location)
              } else {
                // Invalid workflow results must never bypass access checks or choose a default target.
                throw new AppError({
                  code: 'UNAVAILABLE',
                  message: 'This route is unavailable.',
                  status: 503,
                })
              }
            }
          }
        }
      }
    }
    log.set({ status: response.status })
    // Preserve deliberate 404 miss caching (such as deterministic favicon misses) while forcing no-store on errors.
    const allowCache =
      cacheable &&
      (response.status < 400 ||
        (response.status === 404 && Boolean(response.headers.get('cache-control')?.includes('max-age='))))
    return secureResponse(response, allowCache, !management || sharedAnalytics, management && sharedAnalytics)
  } catch (error) {
    const expected = error instanceof AppError
    const status = expected ? error.status : 500
    if (status >= 500) recordFailure(log, error)
    log.set({ errorCode: expected ? error.code : 'INTERNAL_ERROR', status })
    // Visitors on short domains get a page, never a management API error.
    if (!management) return secureResponse(unavailableLinkPage(status), false, true)
    return secureResponse(
      Response.json(
        {
          error: {
            code: expected ? error.code : 'INTERNAL_ERROR',
            message: expected ? error.message : 'An unexpected error occurred.',
          },
        },
        { status },
      ),
      false,
      sharedAnalytics,
      sharedAnalytics,
    )
  } finally {
    const since = syncedBefore
    if (sync) {
      const loggedOrg = log.getContext().organizationId
      const targetOrg = typeof loggedOrg === 'string' && loggedOrg.length > 0 ? loggedOrg : undefined
      ctx.waitUntil(
        runLoggedJob('sync.notify', () =>
          runEffect(notifySync(env, since, targetOrg).pipe(Effect.retry({ times: 1 }), Effect.provide(sync))),
        ),
      )
    }
  }
}
