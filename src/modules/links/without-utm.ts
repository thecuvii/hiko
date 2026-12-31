// A destination without its UTM parameters, to tell a campaign change from a new destination.
export const withoutUtm = (url: string) => {
  try {
    const parsed = new URL(url.trim())
    for (const name of [...parsed.searchParams.keys()])
      if (name.startsWith('utm_')) parsed.searchParams.delete(name)
    return parsed.href
  } catch {
    return url.trim()
  }
}
