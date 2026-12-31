import * as stylex from '@stylexjs/stylex'
import { DownloadIcon } from '@/components/icons/download-icon'
import { Button } from '@/components/ui/button'
import { LinkQr } from './link-qr'
import { LinkQrDownloadButtons } from './link-qr-download-buttons'
import { LinkQrFrame } from './link-qr-frame'
import { sampleQrCode } from './sample-qr-code'

// The QR code in the narrow column of a link's page.
export default function LinkQrPreview() {
  return (
    <div {...stylex.props(styles.column)}>
      <LinkQr>
        <LinkQrFrame size={176}>
          <img src={sampleQrCode} alt="QR code for this link" width={176} height={176} />
        </LinkQrFrame>
        <LinkQrDownloadButtons>
          {['SVG', 'PNG'].map((format) => (
            <Button key={format} size="sm">
              <DownloadIcon />
              {format}
            </Button>
          ))}
        </LinkQrDownloadButtons>
      </LinkQr>
    </div>
  )
}

// The width of the QR column beside the link's details.
const styles = stylex.create({
  column: { width: 240 },
})
