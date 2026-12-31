import { Button } from '@/components/ui/button'
import { Popover } from '@/components/ui/popover'
import { PopoverContent } from '@/components/ui/popover-content'
import { PopoverTrigger } from '@/components/ui/popover-trigger'
import { Text } from '@/components/ui/text'
import { LinkQr } from './blocks/link-qr'
import { LinkQrDownloads } from './link-qr-downloads'
import { LinkQrImage } from './link-qr-image'
import { links } from './links'

// The link's QR code with its downloads, from the page header. Example links never redirect,
// so they explain why instead of showing a code.
export function LinkQrPopover({ id }: { id: string }) {
  const link = links.useOne(id)
  if (!link) return null
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>QR code</PopoverTrigger>
      <PopoverContent align="end" aria-label="QR code">
        {link.example ? (
          <Text size="sm">
            Example links never redirect. Move this link to a connected domain to download a QR code
          </Text>
        ) : (
          <LinkQr>
            <LinkQrImage id={id} size={176} />
            <LinkQrDownloads id={id} />
          </LinkQr>
        )}
      </PopoverContent>
    </Popover>
  )
}
