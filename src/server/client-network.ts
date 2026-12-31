import { isIP } from 'node:net'

// Cloudflare supplies one address, never a forwarded chain. One IPv6 /64 is one client.
export function clientNetwork(address: string) {
  const ip = address.trim().toLowerCase()
  const version = isIP(ip)
  if (version === 4) return ip
  if (version !== 6 || ip.includes('%')) return null

  const [head = '', tail = ''] = ip.split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  // IPv4-mapped addresses can end in dotted decimal instead of two hexadecimal groups.
  const dotted = right.at(-1) ?? left.at(-1)
  if (dotted?.includes('.')) {
    const octets = dotted.split('.').map(Number)
    const ending = right.length ? right : left
    ending.splice(
      -1,
      1,
      ((octets[0] << 8) | octets[1]).toString(16),
      ((octets[2] << 8) | octets[3]).toString(16),
    )
  }
  const groups = [
    ...left,
    ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill('0'),
    ...right,
  ].map((group) => Number.parseInt(group, 16))
  if (groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff)
    return [groups[6] >> 8, groups[6] & 255, groups[7] >> 8, groups[7] & 255].join('.')
  return `${groups
    .slice(0, 4)
    .map((group) => group.toString(16))
    .join(':')}::/64`
}
