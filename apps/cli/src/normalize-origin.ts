export function normalizeOrigin(value: string): string {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error('Provide a valid Hiko management origin, such as https://hiko.example.')
  }
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash)
    throw new Error('The management URL must be an origin without credentials, path, query or fragment.')
  const hostname = url.hostname.toLowerCase()
  const loopback =
    hostname === 'localhost' ||
    hostname === '[::1]' ||
    (/^127(?:\.\d{1,3}){3}$/.test(hostname) && hostname.split('.').every((part) => Number(part) <= 255))
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback))
    throw new Error('HTTPS is required. HTTP is allowed only for explicit loopback hosts.')
  return url.origin
}
