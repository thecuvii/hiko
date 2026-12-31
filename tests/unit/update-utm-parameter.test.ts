import { describe, expect, it } from 'vitest'
import { updateUtmParameter } from '@/modules/utm-templates/update-utm-parameter'

describe('updateUtmParameter', () => {
  it('replaces the first UTM value in place, drops repeats and keeps the fragment', () => {
    expect(
      updateUtmParameter(
        'https://example.com/page?tag=one&utm_campaign=old&tag=two&utm_campaign=older#section',
        'campaign',
        'launch',
      ),
    ).toBe('https://example.com/page?tag=one&utm_campaign=launch&tag=two#section')
  })

  it('keeps the parameter order while a value is edited', () => {
    expect(
      updateUtmParameter('https://example.com/?utm_source=a&ref=1&utm_medium=email', 'source', 'ab'),
    ).toBe('https://example.com/?utm_source=ab&ref=1&utm_medium=email')
  })

  it('treats a key with a leading question mark as a different key, as URL parsing does', () => {
    const destination = 'https://example.com/??utm_source=x'
    expect(new URL(destination).searchParams.get('utm_source')).toBeNull()
    expect(updateUtmParameter(destination, 'source', 'y')).toBe(
      'https://example.com/??utm_source=x&utm_source=y',
    )
  })

  it('appends a parameter that is not present yet', () => {
    expect(updateUtmParameter('https://example.com/?ref=1#top', 'medium', 'email')).toBe(
      'https://example.com/?ref=1&utm_medium=email#top',
    )
  })

  it('removes only the selected UTM key when its authored value is blank', () => {
    expect(
      updateUtmParameter('https://example.com/?utm_source=newsletter&utm_medium=email', 'source', ''),
    ).toBe('https://example.com/?utm_medium=email')
  })

  it('encodes authored Unicode, spaces, and ampersands', () => {
    expect(updateUtmParameter('https://example.com/', 'term', 'café & tea')).toBe(
      'https://example.com/?utm_term=caf%C3%A9+%26+tea',
    )
  })

  it('preserves unrelated raw encoding, empty components and malformed bytes', () => {
    expect(
      updateUtmParameter(
        'https://example.com/page?key=one%20two&&slash=%2f&bad=%FF%2&bare&%75tm_campaign=old&utm_campaign=older&#part%20one',
        'campaign',
        'new & value',
      ),
    ).toBe(
      'https://example.com/page?key=one%20two&&slash=%2f&bad=%FF%2&bare&utm_campaign=new+%26+value&#part%20one',
    )
  })

  it('removes encoded matching keys without decoding unrelated values', () => {
    expect(
      updateUtmParameter(
        'https://example.com/?%75tm_source=old&key=%FF&utm_source=other&&#end',
        'source',
        '',
      ),
    ).toBe('https://example.com/?key=%FF&&#end')
    expect(updateUtmParameter('https://example.com/?utm_source=only#end', 'source', '')).toBe(
      'https://example.com/#end',
    )
  })
})
