export function validateToken(value: string): string {
  const token = value.trim()
  if (!token || token.length > 16_384 || !/^[\x21-\x7e]+$/.test(token))
    throw new Error('Provide a single non-empty API key.')
  return token
}
