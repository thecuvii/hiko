export type UrlQueryRule = Readonly<{
  id: string
  match: (name: string) => boolean
}>

export type UrlQueryEntry = Readonly<{
  name: string
  value: string
}>

export type UrlQueryGroup = Readonly<{
  id: string
  entries: readonly UrlQueryEntry[]
}>

export type UrlDisplayParts = Readonly<{
  address: string
  groups: readonly UrlQueryGroup[]
}>
