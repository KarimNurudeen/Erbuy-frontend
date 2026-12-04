import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, AUTH_EVENT, tokens } from './api'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => load('et_cart', load('eb_cart', [])))
  const [recent, setRecent] = useState(() => load('et_recent', load('eb_recent', [])))
  const [drawer, setDrawer] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [toast, setToast] = useState(null)
  // signed-in customer: undefined while checking, null when signed out
  const [user, setUser] = useState(() => (tokens.get() ? undefined : null))

  const loadUser = useCallback(() => {
    if (!tokens.get()) { setUser(null); return }
    api('/auth/me/').then(setUser).catch(() => { if (!tokens.get()) setUser(null) })
  }, [])
  useEffect(() => {
    loadUser()
    window.addEventListener(AUTH_EVENT, loadUser)
    return () => window.removeEventListener(AUTH_EVENT, loadUser)
  }, [loadUser])
  const signIn = useCallback((data) => { tokens.set({ access: data.access, refresh: data.refresh }); setUser(data.user) }, [])
  const signOut = useCallback(async () => {
    const refresh = tokens.get()?.refresh
    tokens.clear(); setUser(null)
    if (refresh) api('/auth/logout/', { method: 'POST', body: { refresh } }).catch(() => {})
  }, [])

  useEffect(() => { localStorage.setItem('et_cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('et_recent', JSON.stringify(recent)) }, [recent])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const add = useCallback((p, qty = 1, open = true) => {
    setCart((c) => {
      const i = c.findIndex((x) => x.id === p.id)
      const slim = { id: p.id, slug: p.slug, name: p.name, price: Number(p.price), image: p.image, icon: p.category_icon, stock: p.stock }
      if (p.sale_mode === 'enquire') return c
      if (i >= 0) return c.map((x, j) => (j === i ? { ...x, qty: Math.min(x.qty + qty, 20) } : x))
      return [...c, { ...slim, qty }]
    })
    if (p.sale_mode === 'enquire') return
    setToast(`Added “${p.name}”`)
    if (open) setDrawer(true)
  }, [])
  const setQty = (id, qty) => setCart((c) => c.map((x) => (x.id === id ? { ...x, qty: Math.max(1, Math.min(20, qty)) } : x)))
  const remove = (id) => setCart((c) => c.filter((x) => x.id !== id))
  const clear = () => setCart([])
  const seen = useCallback((p) => {
    setRecent((r) => [{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, category_icon: p.category_icon, sale_mode: p.sale_mode }, ...r.filter((x) => x.id !== p.id)].slice(0, 8))
  }, [])

  const value = useMemo(() => ({
    cart, add, setQty, remove, clear, recent, seen, drawer, setDrawer, searchOpen, setSearchOpen,
    user, setUser, signIn, signOut, notify: setToast,
    count: cart.reduce((n, x) => n + x.qty, 0),
    subtotal: cart.reduce((n, x) => n + x.qty * x.price, 0),
  }), [cart, recent, drawer, searchOpen, add, seen, user, signIn, signOut])

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className={'toast' + (toast ? ' show' : '')} role="status" aria-live="polite">{toast}</div>
    </Ctx.Provider>
  )
}
