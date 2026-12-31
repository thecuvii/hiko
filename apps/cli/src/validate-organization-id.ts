export function validateOrganizationId(value: string): string {
  // oxlint-disable-next-line no-control-regex -- Organization IDs cannot contain whitespace or terminal controls.
  if (!value || value.length > 128 || /[\s\u0000-\u001f\u007f]/.test(value))
    throw new Error('Provide a valid organization ID.')
  return value
}
