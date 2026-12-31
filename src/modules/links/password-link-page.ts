import { escapeUTF8 } from 'entities'

// Self-contained: short domains must never serve management scripts or reveal a destination.
export const passwordLinkPage = (action: string, message = '', status = 401) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Password required</title><style>:root{color-scheme:light dark;font-family:ui-sans-serif,system-ui,sans-serif}*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;background:light-dark(oklch(0.976 0.003 106.448),oklch(0.169 0.009 129.051));color:light-dark(oklch(0.224 0.006 121.918),oklch(0.945 0.004 106.476))}main{width:min(100%,408px);padding:24px}h1{margin:0;font-size:20px;font-weight:600}p{font-size:14px;line-height:1.5;color:light-dark(oklch(0.5 0.01 121.805),oklch(0.719 0.009 121.691))}form{display:grid;gap:12px;margin-top:24px}label{font-size:14px;font-weight:500}input,button{width:100%;min-height:44px;padding:10px 12px;border:1px solid light-dark(oklch(0.879 0.01 119.598),oklch(0.38 0.017 125.013));border-radius:6px;font:inherit;font-size:16px;background:light-dark(oklch(1 0 0),oklch(0.229 0.014 126.379));color:inherit}button{font-weight:600;cursor:pointer}input:focus-visible,button:focus-visible{outline:2px solid currentColor;outline-offset:3px}[role=alert]{margin:0;color:light-dark(oklch(0.477 0.153 29.018),oklch(0.824 0.098 27.059))}</style></head><body><main><h1>Password required</h1><p>This link is protected. Enter its password to continue.</p><form method="post" action="${escapeUTF8(action)}"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" minlength="8" maxlength="128" required autofocus${message ? ' aria-invalid="true" aria-describedby="password-error"' : ''}>${message ? `<p id="password-error" role="alert">${escapeUTF8(message)}</p>` : ''}<button type="submit">Continue</button></form></main></body></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        // Chrome applies form-action to the final redirect too. The POST stays same-origin;
        // after a 303, the destination receives only a GET. No scripts can change the form.
        'Content-Security-Policy':
          "default-src 'none'; style-src 'unsafe-inline'; form-action 'self' https: http:; base-uri 'none'; frame-ancestors 'none'",
        ...(status === 429 ? { 'Retry-After': '60' } : {}),
      },
    },
  )
