const cache = new Map()

// Where the Django backend lives. Empty in local dev (Vite proxies /api to :8000);
// set VITE_API_URL=https://api.your-domain.com when building for hosting.
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

// A production build with no backend configured shows the built-in catalogue instead.
export const DEMO = import.meta.env.PROD && !API_URL

// ---- sign-in tokens (passwordless: emailed code → JWT pair) -------------------
const TOKENS = 'et_auth'
export const AUTH_EVENT = 'et-auth-change'
export const tokens = {
  get: () => { try { return JSON.parse(localStorage.getItem(TOKENS)) } catch { return null } },
  set: (t) => { localStorage.setItem(TOKENS, JSON.stringify(t)); window.dispatchEvent(new Event(AUTH_EVENT)) },
  clear: () => { localStorage.removeItem(TOKENS); window.dispatchEvent(new Event(AUTH_EVENT)) },
}

// Anonymous id so recommendations work before someone signs in.
export function visitorId() {
  let v = localStorage.getItem('et_visitor')
  if (!v) {
    v = (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/-/g, '').slice(0, 32)
    localStorage.setItem('et_visitor', v)
  }
  return v
}

let refreshing = null
function refreshTokens() {
  const t = tokens.get()
  if (!t?.refresh) return Promise.resolve(false)
  refreshing ||= fetch(API_URL + '/api/auth/refresh/', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh: t.refresh }),
  })
    .then(async (r) => {
      if (!r.ok) { tokens.clear(); return false }
      const d = await r.json()
      tokens.set({ access: d.access, refresh: d.refresh || t.refresh })
      return true
    })
    .catch(() => false)
    .finally(() => { refreshing = null })
  return refreshing
}

function send(path, opts) {
  const access = tokens.get()?.access
  return fetch(API_URL + '/api' + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(access ? { Authorization: `Bearer ${access}` } : {}), ...opts.headers },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  })
}

export async function api(path, opts = {}) {
  if (DEMO) return (await import('./demo')).demoApi(path, opts)
  let res = await send(path, opts)
  if (res.status === 401 && tokens.get() && !path.startsWith('/auth/refresh')) {
    // expired session: refresh once; if that fails the tokens are cleared and the request is retried signed out
    await refreshTokens()
    res = await send(path, opts)
  }
  if (res.status === 204) return {}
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

export const errorText = (e, fallback = 'Something went wrong. Please try again.') => {
  const d = e?.data
  if (!d) return fallback
  if (typeof d.detail === 'string') return d.detail
  const first = Object.values(d).flat()[0]
  return typeof first === 'string' ? first : fallback
}

export const money = (n) =>
  'GH₵' + Number(n).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
