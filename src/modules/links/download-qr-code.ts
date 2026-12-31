import { downloadFile } from '@/components/ui/download-file'

// Saves a QR code for the short URL; PNGs are large enough for print.
export const downloadQrCode = async (url: string, slug: string, format: 'svg' | 'png') => {
  const QRCode = await import('qrcode')
  if (format === 'svg') {
    downloadFile(`${slug}.svg`, await QRCode.toString(url, { type: 'svg', margin: 1 }), 'image/svg+xml')
    return
  }
  const anchor = document.createElement('a')
  anchor.href = await QRCode.toDataURL(url, { width: 1024, margin: 2 })
  anchor.download = `${slug}.png`
  anchor.click()
}
