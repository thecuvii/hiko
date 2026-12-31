import deepseek from '@/assets/site-icons/deepseek.svg?raw'
import linear from '@/assets/site-icons/linear.svg?raw'
import zolplay from '@/assets/site-icons/zolplay.png?inline'
import claude from '@/assets/site-icons/claude.svg?raw'
import github from '@/assets/site-icons/github.svg?raw'
import gmail from '@/assets/site-icons/gmail.svg?raw'
import google from '@/assets/site-icons/google.svg?raw'
import hackerNews from '@/assets/site-icons/hacker-news.svg?raw'
import linkedin from '@/assets/site-icons/linkedin.svg?raw'
import openai from '@/assets/site-icons/openai.svg?raw'
import productHunt from '@/assets/site-icons/product-hunt.svg?raw'
import vercel from '@/assets/site-icons/vercel.svg?raw'
import x from '@/assets/site-icons/x.svg?raw'
import { devtoolsEnabled } from '@/modules/devtools/devtools-enabled'

const icons = new Map([
  ['northstar.example', linear],
  ['fieldnotes.example', deepseek],
  ['linear.app', linear],
  ['deepseek.com', deepseek],
  ['openai.com', openai],
  ['chatgpt.com', openai],
  ['vercel.com', vercel],
  ['claude.ai', claude],
  ['claude.com', claude],
  ['google.com', google],
  ['producthunt.com', productHunt],
  ['x.com', x],
  ['linkedin.com', linkedin],
  ['mail.google.com', gmail],
  ['github.com', github],
  ['news.ycombinator.com', hackerNews],
])
let zolplayBytes: Uint8Array<ArrayBuffer> | undefined
const readZolplayBytes = () =>
  (zolplayBytes ??= Uint8Array.from(atob(zolplay.split(',')[1]), (character) => character.charCodeAt(0)))

// Bundled fixtures need no egress and are available only to the explicitly enabled recording workspace.
export function localDemoFavicon(
  host: string,
  organizationId: string,
  env: Cloudflare.Env,
): { body: string | Uint8Array<ArrayBuffer>; type: string } | null {
  if (!devtoolsEnabled(env) || organizationId !== 'demo-northstar') return null
  if (host === 'orbit.example' || host === 'zolplay.com')
    return { body: readZolplayBytes(), type: 'image/png' }
  const svg = icons.get(host)
  return svg ? { body: svg, type: 'image/svg+xml; charset=utf-8' } : null
}
