import { useQuery } from '@tanstack/react-query'

// A URL as an SVG QR code data URL, such as a short link that is not created yet.
export function useUrlQrCode(url: string | undefined) {
  return useQuery({
    queryKey: ['qr-code', url] as const,
    enabled: Boolean(url),
    queryFn: async () => {
      const QRCode = await import('qrcode')
      const svg = await QRCode.toString(url ?? '', { type: 'svg', margin: 1 })
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
    },
    staleTime: Infinity,
  }).data
}
