import { expect, it } from 'vitest'
import { linkImageDimensions } from '@/modules/links/link-image-dimensions'

const riff = (chunk: string, body: number[]) =>
  Uint8Array.from(
    [...'RIFF']
      .map((c) => c.charCodeAt(0))
      .concat(
        [0, 0, 0, 0],
        [...`WEBP${chunk}`].map((c) => c.charCodeAt(0)),
        [0, 0, 0, 0],
        body,
      ),
  )

it('reads JPEG dimensions behind metadata segments and padding', () => {
  const metadata = [0xff, 0xe1, 0x00, 0x06, 0, 0, 0, 0]
  const frame = [
    0xff, 0xff, 0xff, 0xc2, 0x00, 0x11, 0x08, 0x02, 0x76, 0x04, 0xb0, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1,
  ]
  expect(linkImageDimensions(Uint8Array.from([0xff, 0xd8, ...metadata, ...frame]), 'image/jpeg')).toEqual({
    width: 1200,
    height: 630,
  })
})

it('rejects JPEGs whose scan starts before a frame header or whose segments are malformed', () => {
  const scan = [0xff, 0xda, 0x00, 0x08, 1, 2, 3, 4, 5, 6]
  expect(linkImageDimensions(Uint8Array.from([0xff, 0xd8, ...scan]), 'image/jpeg')).toBeNull()
  expect(
    linkImageDimensions(Uint8Array.from([0xff, 0xd8, 0x00, ...Array(20).fill(0)]), 'image/jpeg'),
  ).toBeNull()
})

it('reads lossy, lossless and extended WebP dimensions', () => {
  expect(
    linkImageDimensions(riff('VP8 ', [0, 0, 0, 0x9d, 0x01, 0x2a, 0xb0, 0x04, 0x76, 0x02]), 'image/webp'),
  ).toEqual({
    width: 1200,
    height: 630,
  })
  const bits = (1200 - 1) | ((630 - 1) << 14)
  expect(
    linkImageDimensions(
      riff('VP8L', [0x2f, bits & 255, (bits >> 8) & 255, (bits >> 16) & 255, bits >>> 24, 0, 0, 0, 0, 0]),
      'image/webp',
    ),
  ).toEqual({ width: 1200, height: 630 })
  expect(linkImageDimensions(riff('VP8X', [0, 0, 0, 0, 0xaf, 0x04, 0, 0x75, 0x02, 0]), 'image/webp')).toEqual(
    {
      width: 1200,
      height: 630,
    },
  )
  expect(linkImageDimensions(riff('VP8 ', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), 'image/webp')).toBeNull()
})
