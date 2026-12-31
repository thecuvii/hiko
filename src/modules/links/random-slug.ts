const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789'

// Seven characters without look-alikes such as l, o, 0 and 1.
export const randomSlug = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(7)), (value) => alphabet[value % alphabet.length]).join('')
