import { LinkQrFrame } from './blocks/link-qr-frame'
import { links } from './links'

export function LinkQrImage({ id, size }: { id: string; size: number }) {
  const source = links.useQrCode(id)
  return (
    <LinkQrFrame size={size}>
      {source && <img src={source} alt="QR code for this link" width={size} height={size} />}
    </LinkQrFrame>
  )
}
