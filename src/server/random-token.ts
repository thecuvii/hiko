export function randomToken(bytes = 32): string {
  return crypto.getRandomValues(new Uint8Array(bytes)).toHex()
}
