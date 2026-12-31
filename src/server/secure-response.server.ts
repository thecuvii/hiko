// Short-host responses are noindex, so search engines never list short links or their pages.
export const secureResponse = (
  response: Response,
  cacheable: boolean,
  noindex = false,
  noReferrer = false,
) => {
  const headers = new Headers(response.headers)
  if (noindex) headers.set('X-Robots-Tag', 'noindex')
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set(
    'Referrer-Policy',
    noReferrer || headers.get('Referrer-Policy') === 'no-referrer'
      ? 'no-referrer'
      : 'strict-origin-when-cross-origin',
  )
  headers.set('X-Frame-Options', 'DENY')
  if (!cacheable) headers.set('Cache-Control', 'no-store')
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
