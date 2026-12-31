// A change to the links in context, previewed before it is applied. A null expiresAt clears the expiry. An
// edit adds and removes tags and sets the expiry in one go, as a sentence read by the assistant may ask;
// a null expiry leaves it alone.
export type LinkCommand =
  | { action: 'archive' }
  | { action: 'tag'; tag: string }
  | { action: 'untag'; tag: string }
  | { action: 'expire'; expiresAt: number | null }
  | { action: 'edit'; add: string[]; remove: string[]; expiry: { expiresAt: number | null } | null }

// Where the palette is: the command list or a list of choices for one command, starting from a query; a
// sentence the assistant is reading; or a change awaiting Apply. A review remembers the step it came from,
// so Escape returns there.
export type CommandChoiceStep =
  | { kind: 'root'; query?: string }
  | { kind: 'tag'; query?: string }
  | { kind: 'untag'; query?: string }
  | { kind: 'expire'; query?: string }
export type CommandStep =
  | CommandChoiceStep
  | { kind: 'ask'; text: string }
  | { kind: 'review'; command: LinkCommand; back: CommandChoiceStep }
