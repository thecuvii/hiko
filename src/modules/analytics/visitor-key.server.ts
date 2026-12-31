import { hmacHex } from '@/server/hmac-hex'

export const visitorKey = (secret: string, org: string, ip: string) => hmacHex(secret, org, ip)
