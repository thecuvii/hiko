export const hmacHex = async (secret: string, scope: string, value: string) => {
  if (!value) return ''
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  return new Uint8Array(
    await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(JSON.stringify([scope, value.trim().toLowerCase()])),
    ),
  ).toHex()
}
