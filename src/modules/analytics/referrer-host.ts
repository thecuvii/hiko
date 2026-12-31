export const directReferrer = '(direct)'

// The referring site without scheme, path or a leading "www.", so one site groups as one row.
export function referrerHost(referrer: string) {
  try {
    const url = new URL(referrer)
    // Android apps report themselves as android-app://package.name/.
    if (!['http:', 'https:', 'android-app:'].includes(url.protocol) || !url.hostname) return directReferrer
    return url.hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return directReferrer
  }
}
