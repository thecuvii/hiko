// The fields both the visit table and its compact records display.
export type LinkVisit = {
  at: number
  country: string
  countryCode: string
  device: string
  os: string
  referrer: string
  referrerFaviconSrc: string | null
  route: string
}
