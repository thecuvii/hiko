import { escapeUTF8 } from 'entities'
import type { LinkPreview } from './link-preview.schema'

// Unfurlers receive only public metadata and the canonical short URL, never the destination.
export const socialPreviewPage = (preview: LinkPreview, canonical: string, head = false) => {
  const title = escapeUTF8(preview.title)
  const description = escapeUTF8(preview.description)
  const address = escapeUTF8(canonical)
  const image = preview.image ? escapeUTF8(preview.image) : null
  return new Response(
    head
      ? null
      : `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="canonical" href="${address}"><meta name="description" content="${description}"><meta property="og:type" content="website"><meta property="og:url" content="${address}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}">${image ? `<meta property="og:image" content="${image}">` : ''}<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}">${image ? `<meta name="twitter:image" content="${image}">` : ''}</head><body><main><h1>${title}</h1><p>${description}</p><a href="${address}">Open link</a></main></body></html>`,
    {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy':
          "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        'X-Robots-Tag': 'noindex',
      },
    },
  )
}
