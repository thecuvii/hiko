export function devtoolsSeedIdentities() {
  return {
    teammates: [
      {
        id: 'demo-user-maya',
        key: 'maya',
        name: 'Maya Chen',
        role: 'admin',
        email: 'maya@northstar.example',
      },
      { id: 'demo-user-leo', key: 'leo', name: 'Leo Martin', role: 'editor', email: 'leo@northstar.example' },
      {
        id: 'demo-user-nina',
        key: 'nina',
        name: 'Nina Park',
        role: 'editor',
        email: 'nina@northstar.example',
      },
      {
        id: 'demo-user-omar',
        key: 'omar',
        name: 'Omar Hassan',
        role: 'editor',
        email: 'omar@northstar.example',
      },
      {
        id: 'demo-user-ella',
        key: 'ella',
        name: 'Ella Brooks',
        role: 'viewer',
        email: 'ella@northstar.example',
      },
    ],
    invitations: [
      { id: 'demo-invitation-0', name: 'Sophie Turner', email: 'sophie@northstar.example', role: 'editor' },
      { id: 'demo-invitation-1', name: 'Daniel Kim', email: 'daniel@northstar.example', role: 'viewer' },
    ],
  } as const
}
