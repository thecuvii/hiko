import { Schema } from 'effect'
import { countryCodes } from './country-codes'
import { validDestination } from './valid-destination'

const Destination = Schema.String.pipe(
  Schema.check(Schema.isMaxLength(4096)),
  Schema.check(
    Schema.makeFilter(validDestination, {
      message: 'Enter an http:// or https:// destination URL without credentials.',
    }),
  ),
)

export const LinkTargeting = Schema.Struct({
  ios: Schema.optional(Schema.NullOr(Destination)),
  android: Schema.optional(Schema.NullOr(Destination)),
  geo: Schema.optional(
    // Inspect original keys: Record decoding can discard prototype-sensitive keys before a filter runs.
    Schema.declare(
      (input): input is Record<string, string> =>
        typeof input === 'object' &&
        input !== null &&
        !Array.isArray(input) &&
        Object.keys(input).length <= 50 &&
        Object.entries(input).every(
          ([code, destination]) =>
            countryCodes.includes(code) &&
            typeof destination === 'string' &&
            destination.length <= 4096 &&
            validDestination(destination),
        ),
    ).annotate({
      message: 'Choose up to 50 countries using uppercase country codes and valid URLs.',
    }),
  ),
})
