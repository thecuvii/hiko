// The parts of a link that open an editor in place: route nodes and the parts of its page header.
export type LinkNode =
  | 'shortLink'
  | 'title'
  | 'tags'
  | 'note'
  | 'preview'
  | 'password'
  | 'expiry'
  | 'ios'
  | 'android'
  | 'geo'
  | 'destination'
