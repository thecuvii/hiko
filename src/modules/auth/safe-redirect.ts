// Browser URL parsing removes control characters and treats backslashes as slashes.
// Validate the parsed origin as well as the path prefix before passing it to navigation.
export const safeRedirect = (value: unknown) => {
  if (typeof value !== 'string' || !/^\/(?![/\\])/.test(value)) return '/'
  if ([...value].some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127))
    return '/'
  const origin = 'https://hiko.invalid'
  return new URL(value, origin).origin === origin ? value : '/'
}
