import { suggestedSlug } from '@/modules/assistant/suggested-slug'

const genericSegments = new Set([
  'index',
  'home',
  'default',
  'p',
  'post',
  'posts',
  'blog',
  'article',
  'articles',
  'item',
  'items',
  'view',
  's',
  'share',
  'en',
  'zh',
  'ja',
  'ko',
  'de',
  'fr',
  'es',
])
const stopWords = new Set([
  'a',
  'an',
  'the',
  'and',
  'or',
  'of',
  'to',
  'in',
  'on',
  'for',
  'with',
  'by',
  'at',
  'from',
])
const secondLevelDomains = new Set(['co', 'com', 'org', 'net', 'ac', 'gov', 'edu'])

// Path segments that name something, without ids, hashes, locales or generic words.
const meaningfulSegments = (pathname: string) =>
  pathname
    .split('/')
    .map((segment) => {
      try {
        return decodeURIComponent(segment)
          .toLowerCase()
          .replace(/\.[a-z0-9]+$/, '')
      } catch {
        return ''
      }
    })
    .filter(
      (segment) =>
        segment &&
        !genericSegments.has(segment) &&
        !/^\d+$/.test(segment) &&
        !/^[a-z]{2}[-_][a-z]{2,4}$/.test(segment) &&
        !/^[0-9a-f]{8}-[0-9a-f]{4}-/.test(segment) &&
        !/^[0-9a-f]{12,}$/.test(segment) &&
        !/^(?=.*\d)[a-z0-9]{16,}$/.test(segment),
    )

const pathSlugs = (url: URL) => {
  const segments = meaningfulSegments(url.pathname)
  const last = segments.at(-1)
  if (!last) return []
  const previous = segments.at(-2)
  return [previous && last.length < 3 ? `${previous}-${last}` : '', last]
}

// The first few words of a page title, before a trailing site name such as "| GitHub".
const titleSlug = (title: string) => {
  const words = (title.split(/\s[|·–—-]\s/)[0] ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !stopWords.has(word))
  const picked: Array<string> = []
  for (const word of words) {
    if (picked.length === 4 || [...picked, word].join('-').length > 24) break
    picked.push(word)
  }
  return picked.join('-')
}

// The registrable name without www and TLD, so example.com becomes example and bbc.co.uk becomes bbc.
const hostSlug = (hostname: string) => {
  const labels = hostname.replace(/^www\./, '').split('.')
  labels.pop()
  if (labels.length > 1 && secondLevelDomains.has(labels.at(-1) ?? '')) labels.pop()
  return labels.at(-1) ?? ''
}

const parseUrl = (destination: string) => {
  try {
    return new URL(destination)
  } catch {
    return null
  }
}

// Readable short codes for a destination, best first: the assistant's pick, the path, the title, then the host.
export const slugCandidates = ({
  destination,
  title = '',
  suggested,
}: {
  destination: string
  title?: string
  suggested?: string | null
}) => {
  const url = parseUrl(destination)
  return [
    ...new Set(
      [suggested ?? '', ...(url ? pathSlugs(url) : []), titleSlug(title), url ? hostSlug(url.hostname) : '']
        .map(suggestedSlug)
        .filter(Boolean),
    ),
  ]
}
