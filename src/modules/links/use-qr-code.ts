import { useLinkAddress } from './use-link-address'
import { useUrlQrCode } from './use-url-qr-code'

// The short link as an SVG QR code data URL.
export function useQrCode(id: string) {
  return useUrlQrCode(useLinkAddress(id)?.url)
}
