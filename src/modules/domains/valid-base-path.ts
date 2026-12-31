export const validBasePath = (value: string) =>
  value === '' || (value.length <= 128 && /^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(value))
