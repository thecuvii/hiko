import { Schema } from 'effect'
import { validDestination } from './valid-destination'

// Public, authored metadata; never fall back to the internal title or note.
export const LinkPreview = Schema.Struct({
  title: Schema.String.pipe(
    Schema.check(Schema.isMaxLength(200)),
    Schema.check(Schema.makeFilter((value) => Boolean(value.trim()), { message: 'Enter a preview title.' })),
  ),
  description: Schema.String.pipe(Schema.check(Schema.isMaxLength(500))),
  image: Schema.NullOr(
    Schema.String.pipe(
      Schema.check(Schema.isMaxLength(4096)),
      Schema.check(
        Schema.makeFilter((value) => validDestination(value) && new URL(value).href.length <= 4096, {
          message:
            'Use an http:// or https:// image URL without credentials, up to 4096 characters after URL encoding.',
        }),
      ),
    ),
  ),
})
export type LinkPreview = typeof LinkPreview.Type
