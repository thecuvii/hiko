export function devtoolsSeedOwner() {
  return {
    id: 'demo-user-alex',
    name: 'Alex Morgan',
    email: 'alex@northstar.example',
    role: 'owner',
  } as const
}
