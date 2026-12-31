import { validBasePath } from './valid-base-path'

// The base path and short code of a short-link path; the code is empty for the domain root.
export function parseShortPath(pathname: string) {
  const separator = pathname.lastIndexOf('/')
  const basePath = pathname.slice(0, separator)
  if (!validBasePath(basePath)) return null
  try {
    const slug = decodeURIComponent(pathname.slice(separator + 1))
    return slug === '' || /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(slug) ? { basePath, slug } : null
  } catch {
    return null
  }
}
