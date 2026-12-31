export function profileName(value: string | undefined): string {
  const name = value ?? 'default'
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(name))
    throw new Error('Profile names must be 1–64 letters, digits, underscores or hyphens.')
  return name
}
