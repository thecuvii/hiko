import { describe, expect, it } from 'vitest'
import { personNameFromEmail } from '@/modules/auth/person-name-from-email'

describe('names read from an email address', () => {
  it.each([
    ['jane.doe@acme.com', 'Jane Doe'],
    ['jane_doe+newsletter@acme.com', 'Jane Doe'],
    ['JOHN-PAUL.smith@acme.com', 'John Paul Smith'],
    ['alex@example.com', 'Alex'],
    ['12345@qq.com', '12345'],
    ['+only-tag@acme.com', '+only-tag@acme.com'],
  ])('names %s "%s"', (email, name) => {
    expect(personNameFromEmail(email)).toBe(name)
  })
})
