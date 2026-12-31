export const normalizeHostname = (value: string) => value.toLowerCase().trim().replace(/\.$/, '')
