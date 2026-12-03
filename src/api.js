const cache = new Map()

// Where the Django backend lives. Empty in local dev (Vite proxies /api to :8000);
// set VITE_API_URL=https://api.your-domain.com when building for hosting.
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

// A production build with no backend configured shows the built-in catalogue instead.
export const DEMO = import.meta.env.PROD && !API_URL

export async function api(path, opts = {}) {
  if (DEMO) return (await import('./demo')).demoApi(path, opts)
  const res = await fetch(API_URL + '/api' + path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  })
  const isJson = (res.headers.get('content-type') || '').includes('application/json')
  const data = isJson ? await res.json().catch(() => ({})) : {}
  if (!res.ok || !isJson) throw Object.assign(new Error('Request failed'), { status: res.status, data })
  return data
}

// small GET cache so repeated navigation doesn't refetch static lists
export function cached(path) {
  if (!cache.has(path)) {
    const p = api(path).catch((e) => { cache.delete(path); throw e })
    cache.set(path, p)
  }
  return cache.get(path)
}

export const money = (n) =>
  'GH₵' + Number(n).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
