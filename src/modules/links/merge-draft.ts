import type { LinkDraft } from './link-draft'

// Their version with my edits on top: only the fields named by my change keys come from mine.
export const mergeDraft = (theirs: LinkDraft, mine: LinkDraft, keys: string[]): LinkDraft => {
  const has = (key: string) => keys.includes(key)
  const countries = keys.filter((key) => key.startsWith('geo:')).map((key) => key.slice(4))
  return {
    ...theirs,
    ...(has('workflow') && { workflow: structuredClone(mine.workflow) }),
    ...(has('shortLink') && { domainId: mine.domainId, slug: mine.slug }),
    ...(has('title') && { title: mine.title }),
    ...(has('tags') && { tags: mine.tags }),
    ...(has('note') && { note: mine.note }),
    ...(has('preview') && { preview: mine.preview }),
    ...(has('password') && { password: mine.password, removePassword: mine.removePassword }),
    ...(has('expiry') && { expiresAt: mine.expiresAt }),
    ...(has('ios') && { ios: mine.ios }),
    ...(has('android') && { android: mine.android }),
    ...(has('destination') && { destination: mine.destination }),
    geo: [
      ...theirs.geo.filter((rule) => !countries.includes(rule.country)),
      ...mine.geo.filter((rule) => countries.includes(rule.country)),
    ],
  }
}
