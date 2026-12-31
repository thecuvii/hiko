const pages: Record<number, { title: string; text: string }> = {
  404: { title: 'Link not found', text: 'This short link does not exist. Check the address and try again.' },
  405: { title: 'Request not supported', text: 'Open this short link in a browser.' },
  410: { title: 'Link unavailable', text: 'This short link has expired or was turned off by its owner.' },
}
const fallback = { title: 'Link unavailable', text: 'This short link could not be opened. Try again later.' }

// A small self-contained page for visitors whose short link cannot be opened.
// 405 pages pass the methods the address accepts.
export const unavailableLinkPage = (status: number, allow?: string) => {
  const page = pages[status] ?? fallback
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${page.title}</title><style>:root{color-scheme:light dark;font-family:ui-sans-serif,system-ui,sans-serif}body{margin:0;min-height:100vh;display:grid;place-items:center;background:light-dark(oklch(0.976 0.003 106.448),oklch(0.169 0.009 129.051));color:light-dark(oklch(0.224 0.006 121.918),oklch(0.945 0.004 106.476))}main{max-width:360px;padding:24px;text-align:center}p{margin:8px 0 0;font-size:14px;line-height:1.5;color:light-dark(oklch(0.5 0.01 121.805),oklch(0.719 0.009 121.691))}h1{margin:0;font-size:18px;font-weight:600}span{font-size:12px;letter-spacing:.04em;color:light-dark(oklch(0.637 0.009 121.723),oklch(0.545 0.009 121.773))}</style></head><body><main><span>${status}</span><h1>${page.title}</h1><p>${page.text}</p></main></body></html>`,
    {
      status,
      headers: { 'Content-Type': 'text/html; charset=utf-8', ...(allow ? { Allow: allow } : {}) },
    },
  )
}
