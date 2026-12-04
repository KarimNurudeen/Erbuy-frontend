import { useEffect, useState } from 'react'
import { api, cached } from './api'

export function useApi(path, { useCache = false } = {}) {
  const [state, set] = useState({ data: null, loading: true, error: null })
  useEffect(() => {
    if (path == null) return
    let live = true
    set((s) => ({ ...s, loading: true, error: null }))
    ;(useCache ? cached(path) : api(path))
      .then((data) => live && set({ data, loading: false, error: null }))
      .catch((error) => live && set({ data: null, loading: false, error }))
    return () => { live = false }
  }, [path, useCache])
  return state
}

export function useTitle(t) {
  useEffect(() => { document.title = t ? `${t} — Eritbuy` : 'Eritbuy — Laptops, Desktops, Phones, Cars & Accessories' }, [t])
}
