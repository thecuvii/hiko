// A URL as people read it, without its scheme, and without the slash of a bare root path.
export const displayUrl = (url: string) =>
  url
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/^([^/?#]+)\/$/, '$1')
