// What a key may do, in the words shown to people.
export const keyAccess = {
  read: { label: 'Read links', description: 'List and read links. Cannot change anything.' },
  write: { label: 'Read and write links', description: 'Also create, edit and delete links.' },
} as const
