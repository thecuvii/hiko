import { titleCaseLabel } from './title-case-label'

// A starting name read from the address, ignoring any "+tag"; people can change it in their account settings.
export const personNameFromEmail = (email: string) =>
  titleCaseLabel(email.split('@')[0].split('+')[0]) || email
