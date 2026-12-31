import { SchemaIssue } from 'effect'
import type { Schema } from 'effect'
import { AppError } from '@/server/app-error'

const messages: Record<string, string> = {
  hostname: 'Enter the hostname of a connected domain.',
  basePath: 'Enter the base path of a connected domain.',
  domainId: 'Choose a domain.',
  slug: 'Use a short code of up to 64 characters.',
  destination: 'Enter an http:// or https:// destination URL without credentials.',
  ios: 'Enter an http:// or https:// iOS destination without credentials.',
  android: 'Enter an http:// or https:// Android destination without credentials.',
  geo: 'Choose up to 50 countries using uppercase country codes and valid URLs.',
  'preview.title': 'Enter a preview title of up to 200 characters.',
  'preview.description': 'Use a preview description of up to 500 characters.',
  'preview.image': 'Use an http:// or https:// preview image URL without credentials.',
  preview: 'Enter the preview as JSON with a title, description and image.',
  workflow: 'Enter a workflow with valid nodes and branch connections.',
  password: 'Use a password of 8 to 128 characters.',
  passwordProtected: 'Use true or false for password protection.',
  title: 'Use a title of up to 200 characters.',
  note: 'Use a note of up to 2000 characters.',
  tags: 'Use a JSON list of up to 20 tags, each up to 32 characters, like ["launch"].',
  expiresAt: 'Enter a valid expiry date.',
  archived: 'Use true or false for archived.',
}

// Names the first invalid field. Only destination errors keep INVALID_LINK, which forms show beside that field.
const formatIssues = SchemaIssue.makeFormatterStandardSchemaV1()

export const linkFieldError = (error: Schema.SchemaError) => {
  const path = formatIssues(error.issue).issues[0]?.path?.map(String) ?? []
  const field = path.slice(0, 2).join('.') in messages ? path.slice(0, 2).join('.') : (path[0] ?? '')
  return new AppError({
    code: field === 'destination' ? 'INVALID_LINK' : 'INVALID_LINK_FIELD',
    message: messages[field] ?? 'Check the link fields.',
    status: 400,
  })
}
