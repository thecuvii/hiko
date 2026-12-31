import { stripVTControlCharacters } from 'node:util'

export function safeTerminalText(value: string): string {
  // oxlint-disable-next-line no-control-regex -- Remove terminal controls while preserving newline and tab.
  return stripVTControlCharacters(value).replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '')
}
