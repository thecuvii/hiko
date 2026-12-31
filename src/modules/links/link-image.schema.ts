import { Schema } from 'effect'

export const maxLinkImageBytes = 5 * 1024 * 1024
export const maxLinkImageSide = 8192
// Enough for the frame header of a JPEG behind large metadata segments.
export const linkImageHeaderBytes = 256 * 1024
// Seconds a presigned upload stays usable.
export const linkImageUploadLifetime = 300
// Published images are served by the Worker on the management host under this path.
export const linkImagePath = '/link-images/'
export const linkImageTypes = ['image/png', 'image/jpeg', 'image/webp'] as const
export const LinkImageType = Schema.Literals(linkImageTypes)
export type LinkImageType = typeof LinkImageType.Type
export const LinkImageUploadInput = Schema.Union([
  Schema.Struct({
    action: Schema.Literal('begin'),
    type: LinkImageType,
    size: Schema.Number.pipe(
      Schema.check(Schema.isInt()),
      Schema.check(Schema.isBetween({ minimum: 1, maximum: maxLinkImageBytes })),
    ),
  }),
  Schema.Struct({
    action: Schema.Literal('complete'),
    // The published key recorded when the upload began; the presigned PUT is the only upload capability.
    id: Schema.String.pipe(Schema.check(Schema.isPattern(/^previews\/[a-f0-9-]{36}\.(png|jpeg|webp)$/))),
  }),
])
