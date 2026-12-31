// The hostname a destination points at, or null when it does not parse as a URL.
export function destinationHost(destination: string) {
  try {
    return new URL(destination).hostname
  } catch {
    return null
  }
}
