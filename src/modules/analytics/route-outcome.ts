// Which branch of a link's route served a click: a social preview, the password page, the expired page,
// a device or country rule, or the default destination.
export type RouteOutcome =
  | 'preview'
  | 'password'
  | 'expired'
  | 'ios'
  | 'android'
  | `geo:${string}`
  | 'default'
