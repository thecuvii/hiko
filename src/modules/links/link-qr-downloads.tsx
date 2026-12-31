import { DownloadIcon } from '@/components/icons/download-icon'
import { Button } from '@/components/ui/button'
import { LinkQrDownloadButtons } from './blocks/link-qr-download-buttons'
import { downloadQrCode } from './download-qr-code'
import { links } from './links'

const formats = ['svg', 'png'] as const

export function LinkQrDownloads({ id }: { id: string }) {
  const link = links.useOne(id)
  const address = links.useAddress(id)
  if (!link || !address || link.example) return null
  return (
    <LinkQrDownloadButtons>
      {formats.map((format) => (
        <Button key={format} size="sm" onClick={() => void downloadQrCode(address.url, link.slug, format)}>
          <DownloadIcon />
          {format.toUpperCase()}
        </Button>
      ))}
    </LinkQrDownloadButtons>
  )
}
