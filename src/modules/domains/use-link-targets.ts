import { useDomains } from './use-domains'

// The domains new links can go on, and the one a link lands on: the chosen domain while it is serving,
// otherwise the default, otherwise the first serving one.
export function useLinkTargets() {
  const all = useDomains()
  const choices = all.items.filter((domain) => domain.serving)
  const pick = (id: string | null | undefined) =>
    choices.find((domain) => domain.id === id) ?? choices.find((domain) => domain.isDefault) ?? choices[0]
  return { choices, pick, isPending: all.isPending }
}
